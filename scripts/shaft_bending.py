#!/usr/bin/env python3
"""Simple steel shaft lateral bending sensitivity, not bearing or shaft approval.

A cantilever beam with end lateral load F, free length L and solid circular
shaft diameter d has tip displacement F*L**3/(3*E*I) and root bending stress
32*F*L/(pi*d**3). Loads and constraints are idealized; real bearing support,
clip offset, axial thrust and dynamic responses are not represented.
"""
import argparse
import json
import math

def calculate(shaft_diameter_mm=8.0, free_length_mm=90.0,
              lateral_force_n=5.0, modulus_gpa=200.0,
              lateral_load_factor=1.0, allowable_stress_mpa=None):
    if min(shaft_diameter_mm, free_length_mm, modulus_gpa) <= 0:
        raise ValueError("shaft diameter, free length and modulus must be positive")
    if lateral_force_n < 0 or lateral_load_factor < 1:
        raise ValueError("force must be >=0 and factor >=1")
    if allowable_stress_mpa is not None and allowable_stress_mpa <= 0:
        raise ValueError("allowable stress must be positive")
    F = lateral_force_n * lateral_load_factor
    I = math.pi * shaft_diameter_mm**4 / 64
    E = modulus_gpa * 1000  # GPa to N/mm²
    delta = F * free_length_mm**3 / (3 * E * I)
    stress = 32 * F * free_length_mm / (math.pi * shaft_diameter_mm**3)
    result = {
        "shaft_diameter_mm": shaft_diameter_mm,
        "free_length_mm": free_length_mm,
        "load_case_force_n": F,
        "second_moment_mm4": round(I, 3),
        "tip_deflection_mm": round(delta, 5),
        "root_bending_stress_mpa": round(stress, 4),
        "idealization": "straight solid circular isotropic cantilever, transverse tip load",
        "geometry_validated": False,
        "strength_validated": False,
        "unknowns": [
            "true shaft stock and grade",
            "bearing spacing, preload and support stiffness",
            "actual original microphone holder center of mass",
            "cable force vector and bending/torsion",
            "shaft-to-clip connection and clamp slip",
            "dynamic shock, resonance, motor vibration and fatigue",
            "mounting plate and printed-part stiffness",
        ],
    }
    if allowable_stress_mpa is not None:
        result["assumed_allowable_stress_mpa"] = allowable_stress_mpa
        result["stress_ratio_to_assumed_allowable"] = round(
            stress / allowable_stress_mpa, 5)
    return result


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--shaft-diameter-mm", type=float, default=8)
    p.add_argument("--free-length-mm", type=float, default=90)
    p.add_argument("--lateral-force-n", type=float, default=5)
    p.add_argument("--modulus-gpa", type=float, default=200)
    p.add_argument("--lateral-load-factor", type=float, default=1)
    args = p.parse_args()
    print(json.dumps(calculate(**vars(args)), indent=2))


if __name__ == "__main__":
    main()
