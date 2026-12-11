"""Static cable reference only; never authorizes motion."""
import math


def _point(p):
    return isinstance(p, (list, tuple)) and len(p) == 3 and all(
        type(v) in (int, float) and math.isfinite(v) for v in p)


def _box(b, strict=False):
    return isinstance(b, dict) and _point(b.get("min")) and _point(b.get("max")) and all(
        a < z if strict else a <= z for a, z in zip(b["min"], b["max"]))


def evaluate(points, diameter, min_bend_radius, bounds):
    if not isinstance(points, (list, tuple)) or len(points) < 2 or not all(map(_point, points)):
        raise ValueError("Expected finite 3D cable points")
    if not all(type(v) in (int, float) and math.isfinite(v) and v > 0 for v in (diameter, min_bend_radius)):
        raise ValueError("Expected positive cable dimensions")
    if not _box(bounds, True):
        raise ValueError("Invalid enclosure bounds")
    r = diameter / 2
    segments, warnings = [], []
    for i, (a, b) in enumerate(zip(points, points[1:]), 1):
        if math.dist(a, b) == 0:
            raise ValueError("Duplicate adjacent cable points")
        box = {"min": [min(x, y)-r for x, y in zip(a,b)], "max": [max(x,y)+r for x,y in zip(a,b)]}
        segments.append(box)
        if any(x < y for x,y in zip(box["min"],bounds["min"])) or any(x > y for x,y in zip(box["max"],bounds["max"])):
            warnings.append(f"cable:segment:{i}:outside_enclosure")
    for i in range(1,len(points)-1):
        a = [x-y for x,y in zip(points[i],points[i-1])]
        b = [x-y for x,y in zip(points[i+1],points[i])]
        la, lb = math.hypot(*a), math.hypot(*b)
        angle = math.acos(max(-1,min(1,sum(x*y for x,y in zip(a,b))/(la*lb))))
        if angle > 1e-8 and min_bend_radius*math.tan(angle/2) > min(la,lb):
            warnings.append(f"cable:vertex:{i}:insufficient_bend_space")
    return dict(segments=segments,warnings=warnings,safe_motion_approved=False,physically_verified=False,
                limitations=["straight segment proxies only","local bend-space estimate, not a continuous routed curve","no cable dynamics or connector loads"])


def component_overlaps(segments, components):
    if not isinstance(segments,list) or not all(map(_box,segments)) or not isinstance(components,dict) or not all(map(_box,components.values())):
        raise ValueError("Invalid overlap bounds")
    warnings = []
    for i,s in enumerate(segments,1):
        for name,b in components.items():
            if all(x <= v and y >= u for x,y,u,v in zip(s["min"],s["max"],b["min"],b["max"])):
                warnings.append(dict(segment=i,component=name,kind="possible_aabb_overlap"))
    return dict(warnings=warnings,physically_verified=False,safe_motion_approved=False)
