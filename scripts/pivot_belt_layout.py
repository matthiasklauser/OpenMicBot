#!/usr/bin/env python3
"""GT2 two-pulley layout estimator, not a validated mechanical drive design.

An open GT2 belt length is estimated geometrically with pitch circles.
Exact stock belt tooth counts, wrap, flange clearance and tension adjustment
must be checked before cutting/mounting or purchasing a belt.
"""
import argparse
import json
import math

def belt_layout(motor_teeth=20, rotor_teeth=60, center_mm=85.0, pitch_mm=2.0):
    if any(v<=0 for v in (motor_teeth,rotor_teeth,center_mm,pitch_mm)):
        raise ValueError("all parameters must be positive")
    d1=motor_teeth*pitch_mm/math.pi
    d2=rotor_teeth*pitch_mm/math.pi
    r1,r2=d1/2,d2/2
    if center_mm <= abs(r2-r1):
        raise ValueError("pulley pitch circles require greater center spacing")
    beta=math.asin(abs(r2-r1)/center_mm)
    straight=math.sqrt(center_mm**2-(r2-r1)**2)
    length_mm=2*straight+math.pi*(r1+r2)+2*abs(r2-r1)*beta
    motor_wrap_deg=180-2*math.degrees(beta)
    rotor_wrap_deg=180+2*math.degrees(beta)
    teeth=length_mm/pitch_mm
    low=math.floor(teeth)
    high=math.ceil(teeth)
    return {
        "motor_teeth": motor_teeth,
        "rotor_teeth": rotor_teeth,
        "reduction_ratio": rotor_teeth/motor_teeth,
        "center_distance_mm": center_mm,
        "motor_pitch_diameter_mm": round(d1,3),
        "rotor_pitch_diameter_mm": round(d2,3),
        "estimated_open_belt_length_mm": round(length_mm,2),
        "equivalent_belt_teeth": round(teeth,2),
        "nearest_integer_tooth_counts": sorted(set([low,high])),
        "small_pulley_wrap_deg": round(motor_wrap_deg,1),
        "large_pulley_wrap_deg": round(rotor_wrap_deg,1),
        "notes": [
            "Pitch-circle estimate; actual belt stock and tensioning range are not selected",
            "The 60-tooth rotor pulley is an envelope, NOT a modeled tooth profile",
            "Motor mount, belt guides, flanges, acoustic noise and cable interference are unverified",
            "No motion control or structural safety claim"
        ],
    }

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--motor-teeth",type=int,default=20)
    parser.add_argument("--rotor-teeth",type=int,default=60)
    parser.add_argument("--center-mm",type=float,default=85)
    parser.add_argument("--pitch-mm",type=float,default=2)
    args=parser.parse_args()
    print(json.dumps(belt_layout(**vars(args)),indent=2))

if __name__=="__main__":
    main()
