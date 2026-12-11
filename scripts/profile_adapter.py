#!/usr/bin/env python3
"""Adapt arbitrary rig profiles to historic microphone-envelope test schema.

This adapter keeps the *old* microphone bounding-box estimates, changing the
enclosure, speaker centers and candidate axis ranges only. It never proves
that the salvage mechanics can cover those ranges.
"""
import json
from pathlib import Path
try:
    from scripts.export_rig_scad import selected_profile,validate_profile
    from scripts.mechanical_layout import load_config
except ModuleNotFoundError:
    from export_rig_scad import selected_profile,validate_profile
    from mechanical_layout import load_config


def adapt(profile, base=None):
    p=validate_profile(profile)
    cfg=load_config() if base is None else json.loads(json.dumps(base))
    e=p["enclosure"]
    cfg["enclosure"]={
        "inner_width":e["width"],"inner_height":e["height"],
        "grille_to_rear_wall":e["depth"],"clearance_margin":e["margin"]
    }
    cfg["cabinet"]["speaker_centers_y"]=[s["y"] for s in p["speakers"]]
    cfg["cabinet"]["speaker_centers_xy"]=[[s["x"],s["y"]] for s in p["speakers"]]
    cfg["cabinet"]["speaker_diameters"]=[s["diameter"] for s in p["speakers"]]
    t=p["travel"]
    cfg["travel"]={f"{axis}_{side}":t[axis][i] for axis in ("x","y","z","a")
                   for i,side in enumerate(("min","max"))}
    s=p["structure"]
    cfg["portal"]["profile"]=s["profile"]
    cfg["portal"]["upright_x"]=e["width"]/2-s["side_inset"]-s["profile"]/2
    cfg["portal"]["top_y"]=e["height"]/2-s["top_inset"]-s["profile"]/2
    cfg["portal"]["bottom_y"]=-cfg["portal"]["top_y"]
    cfg["portal"]["front_plane_z"]=s["gantry_z"]
    cfg["portal"]["bridge_thickness"]=s["bridge_depth"]
    cfg["portal"]["carriage_width"]=s["carriage_width"]
    cfg["portal"]["carriage_height"]=s["carriage_height"]
    cfg["depth_stage"]["length"]=s["stage_length"]
    cfg["depth_stage"]["width"]=s["stage_width"]
    cfg["depth_stage"]["profile_height"]=s["stage_height"]
    cfg["pivot"]["bearing_housing_width"]=s["cassette_width"]
    cfg["pivot"]["bearing_housing_depth"]=s["cassette_depth"]
    cfg["source_rig_profile"]={"schema":"openmicbot.rig_profile.v1",
                               "verified":False,"hardware_enabled":False}
    return cfg
