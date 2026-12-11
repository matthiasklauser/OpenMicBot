#!/usr/bin/env python3
"""Check calibration data completeness without ever approving physical motion.

Numbers entered in this unmeasured template are NOT authenticated evidence.
This checker only identifies missing input, not safe operation.
"""
import argparse
import json
import math
from pathlib import Path

DEFAULT = Path(__file__).resolve().parents[1]/"config"/"calibration_template_v06.json"
AXES=("x","y","z")
MICS=("SM57","MD421","e906")


def verify(data):
    if data.get("schema")!="openmicbot.microphone_calibration.v0.6" or data.get("units")!="mm":
        raise ValueError("Unexpected calibration file schema or units")
    if data.get("robot_motion_authorized") is not False:
        raise ValueError("Calibration data must never grant motion authorization")
    errors=[]
    for mic in MICS:
        model=data.get("microphones",{}).get(mic)
        if not isinstance(model,dict):
            errors.append(mic+":missing profile")
            continue
        if not model.get("measured",False):
            errors.append(mic+":not measured")
        if not model.get("evidence") or model.get("evidence")=="unmeasured":
            errors.append(mic+":missing measurement evidence")
        for group in ("capsule_center_relative_to_clip_mm","clip_attachment_reference_mm"):
            coords=model.get(group,{})
            for axis in AXES:
                v=coords.get(axis)
                if not isinstance(v,(int,float)) or isinstance(v,bool) or not math.isfinite(v):
                    errors.append(mic+":"+group+"."+axis+" missing or invalid")
        xlr=model.get("installed_xlr",{})
        for key in ("connector_model","orientation"):
            if not xlr.get(key):
                errors.append(mic+":xlr."+key+" missing")
        for key in ("boot_diameter_mm","connected_rear_extent_mm"):
            v=xlr.get(key)
            if not isinstance(v,(int,float)) or isinstance(v,bool) or not math.isfinite(v) or v<=0:
                errors.append(mic+":xlr."+key+" missing or invalid")
        radius=model.get("actual_cable_min_bend_radius_mm")
        if not isinstance(radius,(int,float)) or isinstance(radius,bool) or not math.isfinite(radius) or radius<=0:
            errors.append(mic+":cable bend radius missing")
    hw=data.get("hardware",{})
    for k in ("enclosure_inner_width_mm","enclosure_inner_height_mm",
              "grille_to_rear_wall_mm","shaft_verified_diameter_mm"):
        v=hw.get(k)
        if not isinstance(v,(int,float)) or isinstance(v,bool) or not math.isfinite(v) or v<=0:
            errors.append("hardware:"+k+" missing")
    for k in ("vertical_anti_drop_verified","physical_emergency_stop_verified"):
        if hw.get(k) is not True:
            errors.append("hardware:"+k+" not verified")
    return {"schema":"openmicbot.calibration_check.v0.6",
            "profiles_checked":list(MICS),
            "missing_or_unverified":sorted(errors),
            "calibration_fields_complete":not errors,
            "motion_authorized":False,
            "note":"Completeness is not correctness; real parts, calibration, engineering inspection and independent safety review remain mandatory."}


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file",type=Path,default=DEFAULT)
    args=parser.parse_args()
    data=json.loads(args.file.read_text(encoding="utf-8"))
    print(json.dumps(verify(data),indent=2))


if __name__=="__main__":
    main()
