#!/usr/bin/env python3
"""OpenMicBot v0.3 unified reference model: advisory geometry, NO motion safety.

Logical X = cabinet horizontal, Y = vertical UP, Z = away from grille.
Yaw A rotates end-address microphone toward left/right about vertical Y.
Only microphone and connector *proxy boxes* are included in wall checks.
"""
import argparse
import json
import math
from pathlib import Path

DEFAULT_CONFIG=Path(__file__).resolve().parents[1]/"config"/"mechanical_layout_v03.json"

def load_config(path=DEFAULT_CONFIG):
    data=json.loads(Path(path).read_text(encoding="utf-8"))
    if data["units"]!="mm" or data["status"]!="illustrative_unverified":
        raise ValueError("Unsupported or unexpectedly validated layout")
    return data

def rotate_xz(x,z,angle_deg):
    radians=math.radians(angle_deg)
    return (x*math.cos(radians)+z*math.sin(radians),
            -x*math.sin(radians)+z*math.cos(radians))

def bounds_points(center,half,angle):
    cx,cy,cz=center
    hx,hy,hz=half
    return [(cx+dx,cy+y,cz+dz)
            for x in (-hx,hx) for y in (-hy,hy) for z in (-hz,hz)
            for dx,dz in [rotate_xz(x,z,angle)]]

def moving_proxies(cfg,pose,mic,connector):
    spec=cfg["microphones"][mic]
    x,y,z=pose["x"],pose["y"],pose["z"]
    if spec["address"]=="side":
        # e906 vertically hung; actual acoustic center and XLR exit unverified.
        body=bounds_points((x,y,z),(spec["width"]/2,spec["length"]/2,spec["height"]/2),pose["a"])
        connector_z=z
        connector_y=y-spec["length"]/2-(cfg["connectors"]["straight_extension"] if connector=="straight" else cfg["connectors"]["right_angle_extension"])/2
        ext=(cfg["connectors"]["straight_extension"] if connector=="straight" else cfg["connectors"]["right_angle_extension"])
        plug=bounds_points((x,connector_y,connector_z),(11,ext/2,12),pose["a"])
        if connector=="right-angle":
            offset=cfg["connectors"]["sideways_extension"]/2
            dx,dz=rotate_xz(offset,0,pose["a"])
            side=bounds_points((x+dx,y-spec["length"]/2-20,z+dz),(offset,11,11),pose["a"])
            return {"microphone":body,"xlr":plug,"xlr_elbow":side}
        return {"microphone":body,"xlr":plug}
    front=18 # assumed, NOT calibrated
    rear=spec["length"]-front
    center_offset=(rear-front)/2
    cx,cz=rotate_xz(0,center_offset,pose["a"])
    body=bounds_points((x+cx,y,z+cz),
                       (spec["width"]/2,spec["height"]/2,spec["length"]/2),pose["a"])
    ext=(cfg["connectors"]["straight_extension"] if connector=="straight" else cfg["connectors"]["right_angle_extension"])
    plug_center=rear+ext/2
    ex,ez=rotate_xz(0,plug_center,pose["a"])
    plug=bounds_points((x+ex,y,z+ez),(11,11,ext/2),pose["a"])
    if connector=="right-angle":
        offset=cfg["connectors"]["sideways_extension"]/2
        dx,dz=rotate_xz(offset,rear+15,pose["a"])
        side=bounds_points((x+dx,y,z+dz),(offset,11,11),pose["a"])
        return {"microphone":body,"xlr":plug,"xlr_elbow":side}
    return {"microphone":body,"xlr":plug}

def check_pose(cfg,pose,mic,connector):
    if mic not in cfg["microphones"]:
        raise ValueError("Unknown microphone")
    if connector not in ("straight","right-angle"):
        raise ValueError("Unknown connector")
    tr=cfg["travel"]
    errors=[]
    for axis,lo,hi in (("x","x_min","x_max"),("y","y_min","y_max"),
                       ("z","z_min","z_max"),("a","a_min","a_max")):
        if pose[axis]<tr[lo] or pose[axis]>tr[hi]:
            errors.append("axis_range:"+axis)
    enc=cfg["enclosure"]
    margin=enc["clearance_margin"]
    limits={"x":(-enc["inner_width"]/2+margin,enc["inner_width"]/2-margin),
            "y":(-enc["inner_height"]/2+margin,enc["inner_height"]/2-margin),
            "z":(margin,enc["grille_to_rear_wall"]-margin)}
    proxies=moving_proxies(cfg,pose,mic,connector)
    ranges={}
    for part,points in proxies.items():
        mins=[min(v[i] for v in points) for i in range(3)]
        maxs=[max(v[i] for v in points) for i in range(3)]
        ranges[part]={"min":[round(v,2) for v in mins],
                      "max":[round(v,2) for v in maxs]}
        for i,k in enumerate(("x","y","z")):
            if mins[i]<limits[k][0]-1e-8: errors.append(part+":"+k+"_low")
            if maxs[i]>limits[k][1]+1e-8: errors.append(part+":"+k+"_high")
    return {"pose":pose,"mic":mic,"connector":connector,
            "warnings":sorted(set(errors)),"proxy_aabbs_mm":ranges,
            "safe_motion_approved":False}

def sampled_move(cfg,start,end,mic,connector,steps=120):
    if steps<1 or steps>10000:
        raise ValueError("steps must be between 1 and 10000")
    collisions=set()
    samples=[]
    for i in range(steps+1):
        t=i/steps
        pose={k:round(start[k]+(end[k]-start[k])*t,6) for k in ("x","y","z","a")}
        result=check_pose(cfg,pose,mic,connector)
        for warning in result["warnings"]:
            if warning not in collisions:
                samples.append({"at_fraction":round(t,3),"warning":warning})
                collisions.add(warning)
    return {"from":start,"to":end,"steps":steps+1,
            "warnings":sorted(collisions),"first_warning_samples":samples,
            "safe_motion_approved":False,
            "limitations":["only microphone and connector rectangular proxies",
                           "original clips, rigid gantry and flexible cable excluded",
                           "axis range is illustrative, not homed hardware travel",
                           "sampled path does not guarantee continuous collision-free motion"]}

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config",default=str(DEFAULT_CONFIG))
    parser.add_argument("--mic",choices=["SM57","MD421","e906"],default="SM57")
    parser.add_argument("--connector",choices=["straight","right-angle"],default="right-angle")
    for axis,value in (("x",0),("y",175),("z",50),("a",0)):
        parser.add_argument("--"+axis,type=float,default=value)
    parser.add_argument("--json",action="store_true",help="Print JSON result")
    args=parser.parse_args()
    cfg=load_config(args.config)
    pose={k:getattr(args,k) for k in ("x","y","z","a")}
    result=check_pose(cfg,pose,args.mic,args.connector)
    print(json.dumps(result,indent=2))
if __name__=="__main__":
    main()
