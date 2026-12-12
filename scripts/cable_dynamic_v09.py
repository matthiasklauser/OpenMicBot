"""Sample moving cable anchors against canonical geometry."""
import math
from scripts.cable_anchor_v09 import evaluate as anchor
from scripts.cable_proxy_v09 import evaluate as proxy, component_overlaps
from scripts.geometry_v09 import check

def review(scene,contract,start,end,cable,steps=120,geometry=check):
    if type(steps) is not int or not 1<=steps<=10000:
        raise ValueError("Invalid sample count")
    axes=("x","y","z","a")
    if not all(type(p.get(a)) in (int,float) and math.isfinite(p[a]) for p in (start,end) for a in axes):
        raise ValueError("Invalid endpoint")
    e=scene["rig"]["enclosure"]
    m=e["margin"]
    bounds={"min":[-e["width"]/2+m,-e["height"]/2+m,m],"max":[e["width"]/2-m,e["height"]/2-m,e["depth"]-m]}
    hits={}
    maximum=-math.inf
    fraction=0
    for i in range(steps+1):
        t=i/steps
        pose={a:start[a]+(end[a]-start[a])*t for a in axes}
        route=anchor(cable["waypoints"],pose,cable["available_length"])
        if route["required_length_mm"]>maximum:
            maximum,fraction=route["required_length_mm"],t
        report=geometry(scene,contract,pose)
        p=proxy(route["points"],cable["diameter"],cable["min_bend_radius"],bounds)
        warnings=route["warnings"]+p["warnings"]+[f'cable:segment:{w["segment"]}:overlap:{w["component"]}' for w in component_overlaps(p["segments"],report["aabbs_mm"])["warnings"]]
        for w in dict.fromkeys(warnings):
            h=hits.setdefault(w,dict(warning=w,first_fraction=t,last_fraction=t,sample_count=0))
            h["last_fraction"]=t
            h["sample_count"]+=1
    return dict(warnings=list(hits.values()),samples=steps+1,max_required_length_mm=maximum,max_length_fraction=fraction,min_remaining_length_mm=cable["available_length"]-maximum,physically_verified=False,safe_motion_approved=False,limitations=["kinematic straight spans only","discrete samples may miss collisions","no tension, sag or motion approval"])
