"""Discrete fixed-world cable review, not a safety certification."""
import math
try:
    from scripts.cable_proxy_v09 import evaluate, component_overlaps
    from scripts.geometry_v09 import check
except ModuleNotFoundError:
    from cable_proxy_v09 import evaluate, component_overlaps
    from geometry_v09 import check


def review(scene, contract, start, end, cable, steps=120, geometry=check):
    if type(steps) is not int or not 1 <= steps <= 10000:
        raise ValueError("Invalid sample count")
    axes = ("x", "y", "z", "a")
    if not all(type(p.get(a)) in (int,float) and math.isfinite(p[a]) for p in (start,end) for a in axes):
        raise ValueError("Invalid endpoint")
    e = scene["rig"]["enclosure"]
    m = e["margin"]
    route = evaluate(cable["points"], cable["diameter"], cable["min_bend_radius"],
                     {"min":[-e["width"]/2+m,-e["height"]/2+m,m],
                      "max":[e["width"]/2-m,e["height"]/2-m,e["depth"]-m]})
    hits = {}
    for i in range(steps+1):
        t = i/steps
        pose = {a:start[a]+(end[a]-start[a])*t for a in axes}
        report = geometry(scene,contract,pose)
        for w in component_overlaps(route["segments"],report["aabbs_mm"])["warnings"]:
            key = (w["segment"],w["component"])
            hit = hits.setdefault(key,dict(w,first_fraction=t,last_fraction=t,sample_count=0))
            hit["last_fraction"] = t
            hit["sample_count"] += 1
    return dict(warnings=route["warnings"],overlaps=list(hits.values()),samples=steps+1,
                physically_verified=False,safe_motion_approved=False,
                limitations=["fixed world-space cable only","discrete pose samples may miss collisions","no cable deformation or motion approval"])
