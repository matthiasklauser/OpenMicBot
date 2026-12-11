#!/usr/bin/env python3
"""OpenMicBot v0.9 unified XYZA advisory envelope checks.

Mirrors software/geometry_v09.js. Intentional rectangular proxies, no
physical measurements, original clips, dynamic cable or motion approval.
"""
import json
import math
from pathlib import Path
try:
    from scripts.export_rig_scad import validate_profile, selected_profile
except ModuleNotFoundError:
    from export_rig_scad import validate_profile, selected_profile

ROOT=Path(__file__).resolve().parents[1]
CONTRACT=ROOT/"config"/"geometry_contract_v09.json"
AXES=("x","y","z","a")


def load_contract(path=CONTRACT):
    data=json.loads(Path(path).read_text(encoding="utf-8"))
    if (data.get("schema")!="openmicbot.geometry_contract.v0.9" or
        data.get("units")!="mm" or data.get("validated") is not False):
        raise ValueError("Unexpected or validated reference contract")
    return data


def scene_from_profile(profile,mic="SM57",connector="right-angle",offset=None):
    validate_profile(profile)
    if mic not in ("SM57","MD421","e906") or connector not in ("straight","right-angle"):
        raise ValueError("Unknown microphone/connector")
    offset=[0,0,0] if offset is None else offset
    return {"schema":"openmicbot.scene.v0.9","units":"mm",
            "hardware_enabled":False,"verified":False,"rig":profile,
            "microphone":mic,"connector":connector,
            "manual_capsule_offset_mm":offset}


def rotate(x,z,deg):
    r=math.radians(deg)
    return (x*math.cos(r)+z*math.sin(r),-x*math.sin(r)+z*math.cos(r))


def box(cx,cy,cz,w,h,d):
    return {"min":[cx-w/2,cy-h/2,cz-d/2],
            "max":[cx+w/2,cy+h/2,cz+d/2]}


def rotated_box(center,half,pose):
    points=[]
    for dx in (-half[0],half[0]):
        for dy in (-half[1],half[1]):
            for dz in (-half[2],half[2]):
                rx,rz=rotate(dx,dz,pose["a"])
                points.append([center[0]+rx,center[1]+dy,center[2]+rz])
    return {"min":[min(p[i] for p in points) for i in range(3)],
            "max":[max(p[i] for p in points) for i in range(3)]}


def finite(v):
    return type(v) in (float,int) and math.isfinite(v)


def check(scene,contract,pose):
    if (scene.get("schema")!="openmicbot.scene.v0.9" or
        scene.get("units")!="mm" or scene.get("hardware_enabled") is not False or
        scene.get("verified") is not False):
        raise ValueError("Invalid or potentially hardware-enabled scene")
    if (contract.get("schema")!="openmicbot.geometry_contract.v0.9" or
        contract.get("units")!="mm" or contract.get("validated") is not False):
        raise ValueError("Unrecognized geometry contract")
    rig=validate_profile(scene["rig"])
    if any(not finite(pose.get(a)) for a in AXES):
        raise ValueError("Invalid finite XYZA pose")
    microphone=scene["microphone"]
    connector=scene["connector"]
    if microphone not in contract["mic_profiles"] or connector not in ("straight","right-angle"):
        raise ValueError("Unsupported microphone or XLR")
    offset=scene.get("manual_capsule_offset_mm")
    if not isinstance(offset,list) or len(offset)!=3 or any(not finite(x) for x in offset):
        raise ValueError("Invalid manual capsule offset")
    m=contract["mic_profiles"][microphone]
    e,s,t=rig["enclosure"],rig["structure"],rig["travel"]
    fx=e["width"]/2-s["side_inset"]-s["profile"]/2
    fy=e["height"]/2-s["top_inset"]-s["profile"]/2
    components={
        "frame_left":box(-fx,0,s["gantry_z"],s["profile"],2*fy+s["profile"],s["profile"]),
        "frame_right":box(fx,0,s["gantry_z"],s["profile"],2*fy+s["profile"],s["profile"]),
        "frame_top":box(0,fy,s["gantry_z"],2*fx+s["profile"],s["profile"],s["profile"]),
        "frame_bottom":box(0,-fy,s["gantry_z"],2*fx+s["profile"],s["profile"],s["profile"]),
        "bridge":box(0,pose["y"],s["gantry_z"]+s["profile"]+s["bridge_depth"]/2,
                     2*fx+s["profile"],s["profile"],s["bridge_depth"]),
        "carriage":box(pose["x"],pose["y"],s["gantry_z"]+2*s["profile"]+
                       s["bridge_depth"]+s["profile"]/2,
                       s["carriage_width"],s["carriage_height"],s["profile"]),
        "depth_stage":box(pose["x"],pose["y"],s["gantry_z"]+2*s["profile"]+
                          s["bridge_depth"]+s["stage_length"]/2,
                          s["stage_width"],s["stage_height"],s["stage_length"]),
        "pivot_cassette":box(pose["x"],pose["y"],pose["z"],
                            s["cassette_width"],s["cassette_height"],s["cassette_depth"])
    }
    ox,oz=rotate(offset[0],offset[2],pose["a"])
    capsule=[pose["x"]+ox,pose["y"]+offset[1],pose["z"]+oz]
    def mb(dx,dy,dz,hx,hy,hz):
        rx,rz=rotate(dx,dz,pose["a"])
        return rotated_box([capsule[0]+rx,capsule[1]+dy,capsule[2]+rz],
                           [hx,hy,hz],pose)
    p=contract["connectors"]
    extension=p["straight_extension"] if connector=="straight" else p["right_angle_extension"]
    side=p["sideways_extension"]
    if m["address"]=="side":
        components["microphone"]=mb(0,0,0,m["width"]/2,m["length"]/2,m["height"]/2)
        components["xlr"]=mb(0,-m["length"]/2-extension/2,0,
                             p["plug_width"]/2,extension/2,p["side_address_plug_z_size"]/2)
        if connector=="right-angle":
            components["xlr_elbow"]=mb(side/2,-m["length"]/2-20,0,side/2,11,11)
    else:
        rear=m["length"]-m["capsule_front_offset"]
        center=(rear-m["capsule_front_offset"])/2
        components["microphone"]=mb(0,0,center,m["width"]/2,m["height"]/2,m["length"]/2)
        components["xlr"]=mb(0,0,rear+extension/2,
                             p["plug_width"]/2,p["plug_height"]/2,extension/2)
        if connector=="right-angle":
            components["xlr_elbow"]=mb(side/2,0,rear+15,side/2,11,11)
    warnings=[]
    for a in AXES:
        if pose[a]<t[a][0] or pose[a]>t[a][1]:
            warnings.append("axis_range:"+a)
    if math.hypot(offset[0],offset[2])>1e-8:
        warnings.append("alignment:capsule_off_axis")
    low=[-e["width"]/2+e["margin"],-e["height"]/2+e["margin"],e["margin"]]
    high=[e["width"]/2-e["margin"],e["height"]/2-e["margin"],e["depth"]-e["margin"]]
    for name,b in components.items():
        for i,a in enumerate(("x","y","z")):
            if b["min"][i]<low[i]-1e-8:
                warnings.append("enclosure:"+name+":"+a+"_low")
            if b["max"][i]>high[i]+1e-8:
                warnings.append("enclosure:"+name+":"+a+"_high")
    for i,sp in enumerate(rig["speakers"],1):
        if abs(sp["x"])+sp["diameter"]/2>e["width"]/2 or abs(sp["y"])+sp["diameter"]/2>e["height"]/2:
            warnings.append("speaker:"+str(i)+":outside_outline")
    return {"schema":"openmicbot.geometry_report.v0.9",
            "warnings":sorted(set(warnings)),"aabbs_mm":components,
            "capsule_world_mm":capsule,
            "nominal_yaw_axis_world_mm":[pose["x"],pose["y"],pose["z"]],
            "safe_motion_approved":False,"physically_verified":False,
            "limitations":["no inter-part collision","no original microphone clip geometry",
                           "no dynamic cable envelope","no load or motion certification"]}


def sweep(scene,contract,start,end,samples=120):
    if not isinstance(samples,int) or not 1<=samples<=10000:
        raise ValueError("Invalid sample count")
    first={}
    for i in range(samples+1):
        t=i/samples
        pose={a:start[a]+(end[a]-start[a])*t for a in AXES}
        for warning in check(scene,contract,pose)["warnings"]:
            first.setdefault(warning,t)
    return {"warnings":sorted(first),"first_warning_fraction":first,
            "samples":samples+1,"safe_motion_approved":False}


def main():
    import argparse
    parser=argparse.ArgumentParser(description=__doc__)
    source=parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--preset",choices=["compact_1x12","vertical_2x12",
                                            "horizontal_2x12","quad_4x12"])
    source.add_argument("--input",type=Path)
    parser.add_argument("--mic",choices=["SM57","MD421","e906"],default="SM57")
    parser.add_argument("--connector",choices=["straight","right-angle"],
                        default="right-angle")
    for axis,value in (("x",0),("y",175),("z",50),("a",0)):
        parser.add_argument("--"+axis,type=float,default=value)
    parser.add_argument("--offset-x",type=float,default=0)
    parser.add_argument("--offset-y",type=float,default=0)
    parser.add_argument("--offset-z",type=float,default=0)
    args=parser.parse_args()
    sc=scene_from_profile(selected_profile(args.preset,args.input),args.mic,
                          args.connector,[args.offset_x,args.offset_y,args.offset_z])
    print(json.dumps(check(sc,load_contract(),{a:getattr(args,a) for a in AXES}),
                     indent=2))

if __name__=="__main__":
    main()
