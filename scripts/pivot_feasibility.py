#!/usr/bin/env python3
"""Compare hypothetical coaxial yaw-spindle packaging architectures.

World X horizontal, Y up, Z away from grille. Shaft axis remains at the
nominal microphone capsule's X,Z for proper *kinematic* yaw alignment.
Motor and supporting bearing bodies can be displaced in X/Y/Z, but a
single shifted shaft axis in XZ CANNOT maintain capsule-centered yaw.

Reference only; simplified AABB collisions, unmeasured geometry, NO safe
motion or manufacturing approval.
"""
import argparse
import json
from pathlib import Path
try:
    from scripts.mechanical_layout import load_config, moving_proxies
except ModuleNotFoundError:
    # Direct invocation: python3 scripts/pivot_feasibility.py
    from mechanical_layout import load_config, moving_proxies

ROOT=Path(__file__).resolve().parents[1]
CONFIG=ROOT/"config"/"pivot_feasibility_v05.json"


def load_study(path=CONFIG):
    data=json.loads(Path(path).read_text(encoding="utf-8"))
    if data["units"]!="mm" or data["validated"] is not False:
        raise ValueError("This tool only accepts unvalidated millimeter studies")
    return data


def aabb(center, size):
    return [[center[i]-size[i]/2, center[i]+size[i]/2] for i in range(3)]


def intersects(box_a,box_b):
    """Conservative interval overlap: merely touching is not collision."""
    return all(a[0]<b[1] and b[0]<a[1]
               for a,b in zip(box_a,box_b))


def bounding_points(points):
    return [[min(p[i] for p in points),max(p[i] for p in points)]
            for i in range(3)]


def components(candidate,pose):
    """Rotating bearing supports treated as fixed yaw-stage reference solids.

    Cylinders become axis-aligned bounding boxes, which overestimate volume.
    """
    x,y,z=pose["x"],pose["y"],pose["z"]
    diameter=candidate["bearing_diameter_mm"]
    b_y=y-candidate.get("bearing_center_y_below_capsule_mm",0)
    b_h=candidate.get("bearing_height_y_mm",diameter)
    p_d=candidate["drive_pulley_od_mm"]
    pulley_y=y-candidate.get("pulley_center_y_below_capsule_mm",0)
    motor_y=y-candidate.get("motor_center_y_below_capsule_mm",0)
    motor_x=x+candidate["motor_offset_x_mm"]
    motor_z=z+candidate["motor_offset_z_mm"]
    return {
        "bearing_support":aabb((x,b_y,z),(diameter,b_h,diameter)),
        "driven_pulley":aabb((x,pulley_y,z),(p_d,candidate.get("pulley_height_y_mm",9),p_d)),
        "motor_body":aabb((motor_x,motor_y,motor_z),
                          (candidate["motor_body_width_mm"],
                           42,candidate["motor_body_depth_mm"]))
    }


def wall_warnings(cabinet,object_name,box):
    e=cabinet["enclosure"]
    m=e["clearance_margin"]
    limits=[
        (-e["inner_width"]/2+m,e["inner_width"]/2-m),
        (-e["inner_height"]/2+m,e["inner_height"]/2-m),
        (m,e["grille_to_rear_wall"]-m)
    ]
    result=[]
    for axis,span,limit in zip("xyz",box,limits):
        if span[0]<limit[0]-1e-8:result.append(object_name+":"+axis+"_low")
        if span[1]>limit[1]+1e-8:result.append(object_name+":"+axis+"_high")
    return result


def evaluate(study,layout,candidate_name,pose,mic="SM57",
             connector="right-angle",check_mic_contact=True):
    candidate=study["candidates"][candidate_name]
    fixed=components(candidate,pose)
    moving={name:bounding_points(points) for name,points in
            moving_proxies(layout,pose,mic,connector).items()}
    walls=set()
    for name,b in {**fixed,**moving}.items():
        walls.update(wall_warnings(layout,name,b))
    contact=[]
    if check_mic_contact:
        for static_name,a in fixed.items():
            for moving_name,b in moving.items():
                if intersects(a,b):
                    contact.append(static_name+" overlaps "+moving_name)
    return {
        "candidate":candidate_name,
        "mic":mic,"connector":connector,"pose":pose,
        "wall_warnings":sorted(walls),
        "proxy_contacts":sorted(contact),
        "component_bounds_mm":fixed,
        "kinematic_axis":"same world X,Z as capsule for simple yaw",
        "geometry_proven_safe":False,
        "production_authorized":False,
        "limitations":[
            "axis is assumed at nominal capsule datum, uncalibrated",
            "AABB cylinder proxies overestimate solid contact",
            "holder and shaft may intentionally connect; contacts need engineering review",
            "original clips and moving cable are absent",
            "does not evaluate strength, shaft vibration, pulley torque or hard stops"
        ]
    }


def minimum_z_for_circular_parts(candidate,margin):
    """Only bounds concentric bearing and pulley; excludes mic and motor."""
    r=max(candidate["bearing_diameter_mm"],candidate["drive_pulley_od_mm"])/2
    return margin+r


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--candidate",choices=load_study()["candidates"],
                        default="slim_spindle_2to1")
    parser.add_argument("--mic",choices=["SM57","MD421","e906"],default="SM57")
    parser.add_argument("--connector",choices=["straight","right-angle"],
                        default="right-angle")
    for axis,value in (("x",0),("y",175),("z",30),("a",0)):
        parser.add_argument("--"+axis,type=float,default=value)
    args=parser.parse_args()
    study=load_study()
    layout=load_config()
    pose={a:getattr(args,a) for a in ("x","y","z","a")}
    result=evaluate(study,layout,args.candidate,pose,args.mic,args.connector)
    result["minimum_center_depth_for_bearing_and_pulley_only_mm"]=(
        minimum_z_for_circular_parts(study["candidates"][args.candidate],
                                     layout["enclosure"]["clearance_margin"]))
    print(json.dumps(result,indent=2))


if __name__=="__main__":
    main()
