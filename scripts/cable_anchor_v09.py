"""Kinematic cable waypoint model; not a physical simulation."""
import math

def finite(v):
    return type(v) in (int,float) and math.isfinite(v)

def resolve(waypoints,pose):
    if not isinstance(waypoints,list) or len(waypoints)<2:
        raise ValueError("At least two waypoints required")
    if not all(finite(pose.get(a)) for a in ("x","y","z","a")):
        raise ValueError("Invalid pose")
    c,s=math.cos(math.radians(pose["a"])),math.sin(math.radians(pose["a"]))
    points=[]
    for w in waypoints:
        if not isinstance(w,dict) or not isinstance(w.get("point"),list) or len(w["point"])!=3 or not all(map(finite,w["point"])):
            raise ValueError("Invalid waypoint")
        x,y,z=w["point"]
        if w.get("frame")=="world":
            points.append([x,y,z])
        elif w.get("frame")=="yaw":
            points.append([pose["x"]+c*x+s*z,pose["y"]+y,pose["z"]-s*x+c*z])
        else:
            raise ValueError("Unknown waypoint frame")
    return points

def evaluate(waypoints,pose,available_length):
    if not finite(available_length) or available_length<=0:
        raise ValueError("Invalid available cable length")
    points=resolve(waypoints,pose)
    required=sum(math.dist(a,b) for a,b in zip(points,points[1:]))
    return dict(points=points,required_length_mm=required,remaining_length_mm=available_length-required,
                warnings=["cable:insufficient_length"] if required>available_length else [],
                physically_verified=False,safe_motion_approved=False,
                limitations=["straight waypoint spans only","no sag, tension or bend simulation"])
