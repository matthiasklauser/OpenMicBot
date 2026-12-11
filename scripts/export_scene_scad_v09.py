#!/usr/bin/env python3
"""Generate OpenSCAD reference geometry from the ONE v0.9 Python geometry kernel.

Inputs: unverified v0.9 JSON scene or built-in cabinet preset, no hardware.
Each solid is an *axis-aligned bounding box from the canonical report*.
This intentionally does not approximate a manufacturable rail/clip assembly,
or prove internal collision clearance or controlled motion safety.
"""
import argparse
import json
import math
from pathlib import Path
try:
    from scripts.export_rig_scad import selected_profile
    from scripts.geometry_v09 import scene_from_profile, check, load_contract
    from scripts.cable_proxy_v09 import evaluate, component_overlaps
except ModuleNotFoundError:
    from export_rig_scad import selected_profile
    from geometry_v09 import scene_from_profile, check, load_contract
    from cable_proxy_v09 import evaluate, component_overlaps

AXES=("x","y","z","a")
COMPONENT_TYPES={"frame_left","frame_right","frame_top","frame_bottom","bridge",
 "carriage","depth_stage","pivot_cassette","microphone","xlr","xlr_elbow"}
COLOR={"frame":[0.47,0.61,0.68],"stage":[0.40,0.70,0.64],
       "pivot":[0.85,0.62,0.33],"mic":[0.84,0.89,0.92],
       "xlr":[0.90,0.72,0.38]}


def finite(v):
    return isinstance(v,(float,int)) and not isinstance(v,bool) and math.isfinite(v)


def load_scene(path):
    payload=json.loads(Path(path).read_text(encoding="utf-8"))
    if (payload.get("schema")!="openmicbot.scene.v0.9" or
        payload.get("units")!="mm" or payload.get("verified") is not False or
        payload.get("hardware_enabled") is not False):
        raise ValueError("Only unverified hardware-disabled v0.9 scenes are supported")
    pose=payload.get("pose")
    if not isinstance(pose,dict) or any(not finite(pose.get(a)) for a in AXES):
        raise ValueError("Scene requires finite x/y/z/a position")
    return payload,pose


def fmt(v):
    if not finite(v):
        raise ValueError("Nonfinite geometry in canonical reference")
    return json.dumps(round(v,9),allow_nan=False)


def arr(v):
    return "["+",".join(fmt(x) for x in v)+"]"


def generate(scene,pose,contract=None,cable=None):
    if contract is None:
        contract=load_contract()
    report=check(scene,contract,pose)
    rig=scene["rig"]
    e=rig["enclosure"]
    chunks=[
        "// OpenMicBot v0.9 canonical scene reference proxies",
        "// Generated via scripts/geometry_v09.py check(); DO NOT MACHINE or 3D-PRINT as build CAD.",
        "// All AABBs overestimate rotated solid volumes; real mic clips, cables and fasteners are unknown.",
        "// Positive X right, Y up, Z behind grille. A yaw about world Y.",
        "// No physical motion approval. Dimensions unmeasured.",
        "part=\"assembly\"; // assembly | components | enclosure | speakers | capsule",
        "$fn=56;",
        "module cuboid(low,high){translate(low)cube(high-low);}",
        "module reference_box(low,high,col){color(col) cuboid(low,high);}",
        "module reference_enclosure(){",
        "  color([0.60,0.72,0.79,0.12]) translate(["+fmt(-e["width"]/2)+","+
             fmt(-e["height"]/2)+",0]) cube("+arr([e["width"],e["height"],e["depth"]])+");",
        "  color([0.45,0.61,0.70,0.35]) translate(["+fmt(-e["width"]/2)+","+
             fmt(-e["height"]/2)+",-1]) cube("+arr([e["width"],e["height"],1])+");",
        "}",
        "module reference_speakers(){"
    ]
    for speaker in rig["speakers"]:
        x,y,d=speaker["x"],speaker["y"],speaker["diameter"]
        chunks.append("  color([0.31,0.42,0.48,0.67]) translate("+
                      arr([x,y,1])+") cylinder(d="+fmt(d)+",h=2);")
    chunks+=["}","module reference_components(){"]
    for name,b in report["aabbs_mm"].items():
        if name not in COMPONENT_TYPES:
            raise ValueError("Unexpected canonical component name: "+name)
        if name.startswith("frame") or name=="bridge":
            color=COLOR["frame"]
        elif name=="pivot_cassette":color=COLOR["pivot"]
        elif name=="microphone":color=COLOR["mic"]
        elif name.startswith("xlr"):color=COLOR["xlr"]
        else:color=COLOR["stage"]
        chunks.append("  // "+name)
        chunks.append("  reference_box("+arr(b["min"])+","+
                      arr(b["max"])+","+arr(color)+");")
    chunks+=["}","module reference_capsule(){",
             "  color([0.30,0.94,0.74]) translate("+
             arr(report["capsule_world_mm"])+") sphere(d=8);",
             "  color([0.98,0.81,0.46]) translate("+
             arr(report["nominal_yaw_axis_world_mm"])+") sphere(d=4);",
             "}",
             "if(part==\"enclosure\") reference_enclosure();",
             "else if(part==\"speakers\") reference_speakers();",
             "else if(part==\"components\") reference_components();",
             "else if(part==\"capsule\") reference_capsule();",
             "else {reference_enclosure();reference_speakers();reference_components();reference_capsule();}",
             ""]
    if cable is not None:
        m=e["margin"]
        bounds={"min":[-e["width"]/2+m,-e["height"]/2+m,m],
                "max":[e["width"]/2-m,e["height"]/2-m,e["depth"]-m]}
        proxy=evaluate(cable["points"],cable["diameter"],cable["min_bend_radius"],bounds)
        overlap=component_overlaps(proxy["segments"],report["aabbs_mm"])
        report["cable_reference"]={"proxy":proxy,"overlap":overlap}
        affected={w["segment"] for w in overlap["warnings"]}
        module=["module reference_cable(){","  // Static AABB proxies; not manufacturable cable geometry."]
        for i,b in enumerate(proxy["segments"],1):
            color=[.94,.35,.25,.7] if i in affected else [.34,.74,.66,.5]
            module.append("  // cable_segment_"+str(i))
            module.append("  reference_box("+arr(b["min"])+","+arr(b["max"])+","+arr(color)+");")
        module.append("}")
        idx=next(i for i,line in enumerate(chunks) if line.startswith('if(part=='))
        chunks[idx:idx]=module+['if(part=="cable") reference_cable();']
        chunks[idx+len(module)+1]=chunks[idx+len(module)+1].replace("if(","else if(",1)
        chunks=[line.replace("reference_capsule();}","reference_capsule();reference_cable();}") for line in chunks]
    warning_lines=["// CANONICAL WARNING: "+w for w in report["warnings"]]
    return "\n".join(chunks+warning_lines)+"\n",report


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    source=parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--preset",choices=["compact_1x12","vertical_2x12",
                                            "horizontal_2x12","quad_4x12"])
    source.add_argument("--input",type=Path,help="Existing offline v0.9 scene JSON")
    parser.add_argument("--mic",choices=["SM57","MD421","e906"],default="SM57")
    parser.add_argument("--connector",choices=["straight","right-angle"],default="right-angle")
    parser.add_argument("--pose",nargs=4,type=float,metavar=("X","Y","Z","A"),
                        default=[0,0,50,0],help="Pose for preset scenes, mm/mm/mm/degrees")
    parser.add_argument("--cable",type=Path,help="Optional JSON: points, diameter, min_bend_radius (mm)")
    parser.add_argument("--out",type=Path,required=True)
    parser.add_argument("--report",type=Path,help="Optional same-kernel warnings JSON")
    args=parser.parse_args()
    if args.input:
        scene,pose=load_scene(args.input)
    else:
        scene=scene_from_profile(selected_profile(name=args.preset),
                                 args.mic,args.connector)
        pose=dict(zip(AXES,args.pose))
    cable=json.loads(args.cable.read_text()) if args.cable else None
    rendered,report=generate(scene,pose,cable=cable)
    args.out.write_text(rendered,encoding="utf-8")
    if args.report:
        args.report.write_text(json.dumps(report,indent=2)+"\n",encoding="utf-8")
    print("Generated unverified scene reference:",args.out,
          "| warning count:",len(report["warnings"]))


if __name__=="__main__":
    main()
