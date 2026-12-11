#!/usr/bin/env python3
"""Static sensitivity estimate for the dual-bearing pivot. Not load certification.

A lateral cantilever load produces a bending moment at the shaft.
With a two-bearing arrangement and axial spacing L, the idealized reaction
couple per bearing is F ~= M/L. This omits gravity direction, axial bearing
thrust, dynamic motion, clip/cable loads, resonance, and housing deflection.
"""
import argparse
import json

GRAVITY = 9.80665

def estimate(mass_kg, offset_mm, bearing_spacing_mm, factor=1.0,
             cable_force_n=0.0, cable_offset_mm=0.0):
    if mass_kg < 0 or offset_mm < 0 or bearing_spacing_mm <= 0 or factor < 1:
        raise ValueError("mass and offset must be nonnegative; spacing>0, factor>=1")
    if cable_force_n < 0 or cable_offset_mm < 0:
        raise ValueError("cable force and offset must be nonnegative")
    gravity_force = mass_kg * GRAVITY
    gravity_moment = gravity_force * offset_mm / 1000
    cable_moment = cable_force_n * cable_offset_mm / 1000
    total = factor * (gravity_moment + cable_moment)
    return {
        "mass_kg": mass_kg,
        "gravity_force_n": round(gravity_force,3),
        "nominal_gravity_moment_nm": round(gravity_moment,3),
        "nominal_cable_moment_nm": round(cable_moment,3),
        "factor": factor,
        "design_case_moment_nm": round(total,3),
        "bearing_spacing_mm": bearing_spacing_mm,
        "idealized_reaction_per_bearing_n": round(total/(bearing_spacing_mm/1000),1),
        "interpretation": "Conservative lateral-moment sensitivity scenario only",
        "certified": False,
        "unknowns": ["real center of mass","axis orientation and load direction",
                     "bearing axial capacity","print and fastener strength",
                     "drive torque","cable pull and shock loads",
                     "shaft deflection and preload"]
    }

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mass-kg", type=float, default=1.0)
    parser.add_argument("--offset-mm", type=float, default=180)
    parser.add_argument("--bearing-spacing-mm", type=float, default=28)
    parser.add_argument("--factor", type=float, default=3.0)
    parser.add_argument("--cable-force-n", type=float, default=0.0)
    parser.add_argument("--cable-offset-mm", type=float, default=0.0)
    args = parser.parse_args()
    print(json.dumps(estimate(**vars(args)),indent=2))

if __name__=="__main__":
    main()
