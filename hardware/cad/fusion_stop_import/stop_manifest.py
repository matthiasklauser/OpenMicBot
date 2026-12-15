"""Validate review-only Y-up stop CAD interchange; convert mm to Fusion cm."""
import math

def number(x):
    if isinstance(x, bool) or not isinstance(x, (int, float)) or not math.isfinite(x):
        raise ValueError("Finite number required")
    return x

def vector(x, length):
    if not isinstance(x, list) or len(x) != length:
        raise ValueError("Invalid vector")
    return [number(n) for n in x]

def validate(data):
    if data.get("schema") != "openmicbot.stop-cad.v0.9" or data.get("units") != "mm" or data.get("up_axis") != "Y" or data.get("review_only") is not True or data.get("safe_motion_approved") is not False or data.get("physically_verified") is not False:
        raise ValueError("Unsupported or non-review manifest")
    blocks = data["blocks"]
    if len(blocks) != 2 or {b["id"] for b in blocks} != {"stop_lower", "stop_upper"}:
        raise ValueError("Two distinct stops required")
    result = []
    for b in blocks:
        center = vector(b["center"], 3)
        size = vector(b["size_mm"], 3)
        p = b["pattern"]
        d, edge = number(p["diameter"]), number(p["edge"])
        if min(*size, d, edge) <= 0 or b["hole_axis"] != "Y" or [p["width"], p["thickness"], p["depth"]] != size:
            raise ValueError("Invalid block dimensions")
        holes = [vector(h, 2) for h in p["holes"]]
        if len(holes) != 4 or len({tuple(h) for h in holes}) != 4:
            raise ValueError("Four distinct holes required")
        for i, (x,z) in enumerate(holes):
            if abs(x)+d/2+edge > size[0]/2 or abs(z)+d/2+edge > size[2]/2:
                raise ValueError("Insufficient edge clearance")
            if any(math.hypot(x-u,z-v) <= d for u,v in holes[:i]):
                raise ValueError("Overlapping holes")
        result.append(dict(id=b["id"], center_cm=[n/10 for n in center], size_cm=[n/10 for n in size], holes_cm=[[n/10 for n in h] for h in holes], diameter_cm=d/10))
    return result
