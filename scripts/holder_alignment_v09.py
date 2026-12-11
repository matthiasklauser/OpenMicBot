#!/usr/bin/env python3
"""Conservative, zero-hardware original-clip adjustment calculator.

Requires measured clip-to-capsule and clip-attachment datums, plus chosen
physical travel ranges. Default configurations intentionally have null
measurements/ranges, so they return BLOCKED rather than invented fits.

Does NOT validate acoustic-center identification, original clip strength,
thread fitting, metal bearings, structural loads, XLR or cable clearance.
"""
import argparse
import json
import math
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
CALIBRATION=ROOT/"config"/"calibration_template_v06.json"
HOLDERS=ROOT/"config"/"holder_adjustment_v09.json"
AXES=("x","y","z")
MICS=("SM57","MD421","e906")


def finite(x):
    return isinstance(x,(int,float)) and not isinstance(x,bool) and math.isfinite(x)


def validate_sources(calibration,holders):
    if (calibration.get("schema")!="openmicbot.microphone_calibration.v0.6" or
        calibration.get("units")!="mm" or
        calibration.get("robot_motion_authorized") is not False):
        raise ValueError("Invalid or motion-enabled calibration source")
    if (holders.get("schema")!="openmicbot.holder_adjustment.v0.9" or
        holders.get("units")!="mm" or holders.get("validated") is not False or
        holders.get("safe_motion_approved") is not False):
        raise ValueError("Invalid or motion-enabled holder contract")


def solve(calibration,holders,mic,yaw_min=-60,yaw_max=60):
    validate_sources(calibration,holders)
    if mic not in MICS:
        raise ValueError("Unsupported original-holder microphone profile")
    if not all(finite(v) for v in (yaw_min,yaw_max)) or yaw_min>yaw_max:
        raise ValueError("Invalid finite yaw range")
    if yaw_min<-180 or yaw_max>180:
        raise ValueError("Yaw range outside reference study")
    profile=calibration["microphones"][mic]
    limits=holders["ranges"][mic]
    missing=[]
    C=profile["capsule_center_relative_to_clip_mm"]
    D=profile["clip_attachment_reference_mm"]
    for axis in AXES:
        if not finite(C.get(axis)):
            missing.append("capsule_center_relative_to_clip_mm."+axis)
        if not finite(D.get(axis)):
            missing.append("clip_attachment_reference_mm."+axis)
        bounds=limits.get(axis)
        if not isinstance(bounds,list) or len(bounds)!=2 or not all(finite(v) for v in bounds) or bounds[0]>=bounds[1]:
            missing.append("manual_holder_range."+axis)
    if not profile.get("measured") or profile.get("evidence") in (None,"","unmeasured"):
        missing.append("actual original-clip measurements and evidence")
    if not profile.get("original_clip_model") or not profile.get("original_clip_thread"):
        missing.append("original clip identification and mounting thread")
    result={"schema":"openmicbot.holder_alignment_report.v0.9","microphone":mic,
            "yaw_interval_deg":[yaw_min,yaw_max],
            "missing_inputs":sorted(missing),
            "geometric_adjustment_in_range":False,
            "original_holder_fit_verified":False,
            "manufacturing_approved":False,"safe_motion_approved":False,
            "limitations":[
                "input provenance and microphone acoustic center are not physically verified by code",
                "actual original microphone clip geometry and strain relief absent",
                "no bearing shaft deflection or thread load study",
                "no motor hardware, electrical or enclosure swept-volume checks"
            ]}
    if missing:
        result["status"]="BLOCKED_MISSING_MEASUREMENTS"
        result["required_manual_adjustment_mm"]=None
        return result
    offset={a:C[a]+D[a] for a in AXES}
    travel={a:-(C[a]+D[a]) for a in AXES}
    out={a:travel[a]<limits[a][0] or travel[a]>limits[a][1] for a in AXES}
    r=math.hypot(offset["x"],offset["z"])
    # Displacement between yaw endpoints of an off-axis capsule around +Y.
    radians=math.radians(yaw_max-yaw_min)
    endpoint_displacement=2*r*abs(math.sin(radians/2))
    result.update({
        "status":"REFERENCE_RANGE_CHECK_ONLY",
        "nominal_unadjusted_capsule_offset_mm":offset,
        "unadjusted_radial_yaw_offset_mm":round(r,6),
        "unadjusted_capsule_arc_endpoint_displacement_mm":round(endpoint_displacement,6),
        "required_manual_adjustment_mm":travel,
        "per_axis_out_of_range":out,
        "geometric_adjustment_in_range":not any(out.values()),
        "post_adjustment_radial_offset_mm":0.0 if not any(out.values()) else None,
        "note":"Mathematical center is zero only if locks are accurate and offsets measured; this DOES NOT authorize construction."
    })
    return result


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--calibration",type=Path,default=CALIBRATION)
    parser.add_argument("--holders",type=Path,default=HOLDERS)
    parser.add_argument("--mic",choices=MICS,default="SM57")
    parser.add_argument("--yaw-min",type=float,default=-60)
    parser.add_argument("--yaw-max",type=float,default=60)
    args=parser.parse_args()
    calibration=json.loads(args.calibration.read_text(encoding="utf-8"))
    holders=json.loads(args.holders.read_text(encoding="utf-8"))
    print(json.dumps(solve(calibration,holders,args.mic,args.yaw_min,args.yaw_max),indent=2))


if __name__=="__main__":
    main()
