#!/usr/bin/env python3
"""Mechanical v0.4 interface audit. Advisory geometry only; never authorize motion.

Data sources:
- config/mechanical_layout_v03.json (original unmeasured enclosure/travel)
- config/mechanical_interfaces_v04.json (datum/interface proposals)
- scripts/mechanical_layout.py (uncalibrated mic/XLR proxy boxes)

This audit deliberately exposes contradictions in earlier reference models.
"""
import argparse
import json
from pathlib import Path
from scripts.mechanical_layout import load_config, check_pose

ROOT=Path(__file__).resolve().parents[1]
INTERFACES=ROOT/"config"/"mechanical_interfaces_v04.json"
AXES=("x","y","z","a")


def load_interfaces(path=INTERFACES):
    obj=json.loads(Path(path).read_text(encoding="utf-8"))
    if obj["units"]!="mm" or obj["validated"] is not False:
        raise ValueError("Mechanical interface schema must remain unvalidated")
    return obj


def local_to_world(point):
    """Rotate pivot-only Z-up coordinates -90 degrees about world X.

    Local +X -> global +X; local +Y -> global -Z; local +Z -> global +Y.
    """
    x,y,z=point
    return (x,z,-y)


def pose_datums(pose):
    """Design-level datum positions. This is not a mechanical joint solver."""
    return {
        "frame":[0.0,0.0,0.0],
        "Y_bridge":[0.0,pose["y"],0.0],
        "X_carriage":[pose["x"],pose["y"],0.0],
        "Z_carriage":[pose["x"],pose["y"],pose["z"]],
        "yaw_pivot":[pose["x"],pose["y"],pose["z"]]
    }


def _bounds(points):
    return [(min(p[i] for p in points),max(p[i] for p in points))
            for i in range(3)]


def _box(cx,cy,cz,dx,dy,dz):
    return [[cx-dx/2,cx+dx/2],
            [cy-dy/2,cy+dy/2],
            [cz-dz/2,cz+dz/2]]


def _enclosure_flags(name, box, config):
    enc=config["enclosure"]
    m=enc["clearance_margin"]
    limits=[(-enc["inner_width"]/2+m,enc["inner_width"]/2-m),
            (-enc["inner_height"]/2+m,enc["inner_height"]/2-m),
            (m,enc["grille_to_rear_wall"]-m)]
    out=[]
    for axis,(b,lim) in zip(("x","y","z"),zip(box,limits)):
        if b[0]<lim[0]-1e-8:out.append(name+":"+axis+"_low")
        if b[1]>lim[1]+1e-8:out.append(name+":"+axis+"_high")
    return out


def audit_pose(config,interfaces,pose,mic="SM57",connector="right-angle"):
    envelope=check_pose(config,pose,mic,connector)
    p=config["portal"]
    stage=config["depth_stage"]
    pivot=config["pivot"]
    # Fixed world coordinate reference from v0.3 OpenSCAD portal model.
    # Bounded by real room walls only; this does NOT solve collisions
    # among reference components or their mechanical attachment.
    ref_frame=_box(0,0,p["front_plane_z"]+p["profile"]/2,
                   2*p["upright_x"]+p["profile"],
                   p["top_y"]-p["bottom_y"]+p["profile"],p["profile"])
    # Base of depth stage extends from z=90 to z=270 in v0.3 ref.
    # Not identical to the commanded z of the microphone capsule.
    z_stage=_box(pose["x"],pose["y"],90+stage["length"]/2,
                 stage["width"],stage["profile_height"],stage["length"])
    # Previous pivot proxy was centered directly at nominal mic pivot.
    cassette=_box(pose["x"],pose["y"],pose["z"],
                  pivot["bearing_housing_width"],75,
                  pivot["bearing_housing_depth"])
    bounds={"portal_reference":ref_frame,"z_stage_reference":z_stage,
            "yaw_cassette_reference":cassette}
    flags=set(envelope["warnings"])
    for part,b in bounds.items():
        flags.update(_enclosure_flags(part,b,config))
    datum=pose_datums(pose)
    return {
        "pose":pose,"microphone":mic,"connector":connector,
        "datum_world_mm":datum,
        "reference_bounds_mm":bounds,
        "warnings":sorted(flags),
        "uncalibrated_references":{
            "clip_original_geometry":"unknown",
            "capsule_to_clip_mm":"unknown",
            "z_stage_to_yaw_bracket":"concept envelope only",
            "yaw_bearing_local_z_to_world_y":local_to_world((0,0,1))
        },
        "safe_motion_approved":False,
        "engineering_blockers":interfaces["hard_blocks"]
    }


def swept_audit(config,interfaces,start,end,mic="SM57",
                connector="right-angle",steps=48):
    if not 1<=steps<=10000:raise ValueError("steps must be 1..10000")
    first={}
    for i in range(steps+1):
        alpha=i/steps
        pose={k:start[k]+(end[k]-start[k])*alpha for k in AXES}
        report=audit_pose(config,interfaces,pose,mic,connector)
        for flag in report["warnings"]:
            first.setdefault(flag,round(alpha,4))
    return {"start":start,"end":end,"samples":steps+1,
            "warnings":sorted(first),
            "first_warning_fraction":first,
            "clearance_certified":False,
            "limitations":["sampled exterior AABB limits, no continuous proof",
                           "moving structure may self-intersect",
                           "real mic clips and cable volume excluded",
                           "mechanical hard stops not designed"]}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mic",choices=("SM57","MD421","e906"),default="SM57")
    parser.add_argument("--connector",choices=("straight","right-angle"),default="right-angle")
    for axis,value in (("x",0),("y",175),("z",50),("a",0)):
        parser.add_argument("--"+axis,type=float,default=value)
    args=parser.parse_args()
    pose={k:getattr(args,k) for k in AXES}
    print(json.dumps(audit_pose(load_config(),load_interfaces(),
                                pose,args.mic,args.connector),indent=2))


if __name__=="__main__":
    main()
