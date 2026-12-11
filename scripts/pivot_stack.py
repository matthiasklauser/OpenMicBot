#!/usr/bin/env python3
"""Axial packaging sanity checks for the pivot drive stack.

Only Z interval geometry is checked. Real fastener, hub, pulley and lateral
interference remains UNKNOWN. No manufacturing or safety approval.
"""
import json

DEFAULT = {
    "housing_top_mm":60,
    "shaft_bottom_mm":-10,
    "shaft_length_mm":120,
    "pulley_bottom_mm":64,
    "pulley_thickness_mm":9,
    "hub_bottom_mm":76,
    "hub_clamp_height_mm":20,
    "hub_flange_height_mm":6,
    "plate_thickness_mm":7,
    "minimum_pulley_hub_gap_mm":2,
    "minimum_hub_shaft_overlap_mm":16
}

def check(params=None):
    p={**DEFAULT,**(params or {})}
    low=p["shaft_bottom_mm"]
    high=low+p["shaft_length_mm"]
    pulley_high=p["pulley_bottom_mm"]+p["pulley_thickness_mm"]
    hub_clamp_high=p["hub_bottom_mm"]+p["hub_clamp_height_mm"]
    flange_high=hub_clamp_high+p["hub_flange_height_mm"]
    plate_high=flange_high+p["plate_thickness_mm"]
    hub_overlap=max(0,min(high,hub_clamp_high)-max(low,p["hub_bottom_mm"]))
    problems=[]
    if low>=0 or high<=p["housing_top_mm"]:
        problems.append("shaft does not extend through housing")
    if high<pulley_high:
        problems.append("shaft does not extend through pulley")
    if p["pulley_bottom_mm"]<p["housing_top_mm"]:
        problems.append("pulley overlaps housing axial region")
    if p["hub_bottom_mm"]-pulley_high<p["minimum_pulley_hub_gap_mm"]:
        problems.append("insufficient pulley-to-hub gap")
    if hub_overlap<p["minimum_hub_shaft_overlap_mm"]:
        problems.append("insufficient shaft insertion into hub")
    if high>flange_high:
        problems.append("shaft protrudes into top plate envelope")
    return {
        "shaft_interval_mm":[low,high],
        "pulley_interval_mm":[p["pulley_bottom_mm"],pulley_high],
        "hub_clamp_interval_mm":[p["hub_bottom_mm"],hub_clamp_high],
        "plate_interval_mm":[flange_high,plate_high],
        "shaft_hub_engagement_mm":round(hub_overlap,2),
        "axial_packaging_warnings":problems,
        "package_clear_in_1d":not problems,
        "production_verified":False,
        "limitations":["only axial intervals, no radial geometry",
                       "clamp and pulley hubs have no torque validation",
                       "fixed offsets may not match actual bearing and Z-stage",
                       "no endstop or physical yaw stop"],
    }

if __name__=="__main__":
    print(json.dumps(check(),indent=2))
