#!/usr/bin/env python3
"""Generate a standalone OpenSCAD *concept* preview from arbitrary rig JSON.

No physical measurements, drive calculations, fabrication geometry or
safe-motion approval is inferred. Can use a built-in example or an exported
offline Parametric Studio profile.
"""
import argparse
import json
import math
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = ROOT / "config" / "rig_profiles_v1.json"
SOURCE = ROOT / "hardware" / "cad" / "parametric_rig.scad"


def finite(v, name, strictly_positive=True, allow_negative=False):
    if isinstance(v, bool) or not isinstance(v, (int, float)) or not math.isfinite(v):
        raise ValueError(name + " must be a finite number")
    if allow_negative:
        return v
    if strictly_positive and v <= 0:
        raise ValueError(name + " must be > 0")
    if not strictly_positive and v < 0:
        raise ValueError(name + " must be >= 0")
    return v


def validate_profile(profile):
    if not isinstance(profile, dict):
        raise ValueError("Profile is not a JSON object")
    for group in ("enclosure", "structure", "travel"):
        if not isinstance(profile.get(group), dict):
            raise ValueError("Missing " + group)
    enclosure = profile["enclosure"]
    for field in ("width", "height", "depth", "margin"):
        finite(enclosure.get(field), "enclosure." + field, field != "margin")
    if 2*enclosure["margin"] >= min(enclosure["width"], enclosure["height"], enclosure["depth"]):
        raise ValueError("Margin consumes the enclosure")
    structure = profile["structure"]
    for k in ("profile", "side_inset", "top_inset", "gantry_z", "bridge_depth",
              "carriage_width", "carriage_height", "stage_width", "stage_height",
              "stage_length", "cassette_width", "cassette_height", "cassette_depth"):
        finite(structure.get(k), "structure." + k)
    speakers = profile.get("speakers")
    if not isinstance(speakers, list) or not 1 <= len(speakers) <= 16:
        raise ValueError("Speaker count must be 1..16")
    for i, speaker in enumerate(speakers):
        if not isinstance(speaker, dict):
            raise ValueError("Invalid speaker object")
        for field in ("x", "y", "diameter"):
            finite(speaker.get(field), f"speaker[{i}].{field}", allow_negative=field in ("x", "y"))
    for axis in ("x", "y", "z", "a"):
        r = profile["travel"].get(axis)
        if not isinstance(r, list) or len(r) != 2:
            raise ValueError("Travel range missing for " + axis)
        for v in r:
            if isinstance(v, bool) or not isinstance(v, (float, int)) or not math.isfinite(v):
                raise ValueError("Invalid travel numeric value for " + axis)
        if r[0] >= r[1]:
            raise ValueError("Travel range inverted for " + axis)
    return profile


def selected_profile(name=None, input_path=None):
    if (name is None) == (input_path is None):
        raise ValueError("Specify exactly one example preset or imported JSON profile")
    if name is not None:
        obj = json.loads(EXAMPLES.read_text(encoding="utf-8"))
        return validate_profile(obj["presets"][name])
    obj = json.loads(Path(input_path).read_text(encoding="utf-8"))
    if (obj.get("schema") not in ("openmicbot.rig_profile.v1",
                                   "openmicbot.scene.v0.9") or
        (obj.get("units", "mm" if obj.get("schema")=="openmicbot.rig_profile.v1"
                              else None) != "mm") or
        obj.get("verified") is not False or obj.get("hardware_enabled") is not False):
        raise ValueError("JSON must be a simulation-only v0.7 or v0.9 scene")
    return validate_profile(obj["profile"] if obj["schema"]=="openmicbot.rig_profile.v1"
                            else obj["rig"])


def render(profile, source=None):
    profile = validate_profile(profile)
    src = SOURCE.read_text(encoding="utf-8") if source is None else source
    enclosure = profile["enclosure"]
    structure = profile["structure"]
    overrides = {
        "cab_width": enclosure["width"],
        "cab_height": enclosure["height"],
        "cab_depth": enclosure["depth"],
        "clearance": enclosure["margin"],
        "speaker_layout": [[v["x"], v["y"], v["diameter"]] for v in profile["speakers"]],
        "portal_profile": structure["profile"],
        "side_inset": structure["side_inset"],
        "top_inset": structure["top_inset"],
        "gantry_z": structure["gantry_z"],
        "bridge_depth": structure["bridge_depth"],
        "carriage_width": structure["carriage_width"],
        "carriage_height": structure["carriage_height"],
        "stage_width": structure["stage_width"],
        "stage_height": structure["stage_height"],
        "stage_length": structure["stage_length"],
        "cassette_width": structure["cassette_width"],
        "cassette_height": structure["cassette_height"],
        "cassette_depth": structure["cassette_depth"],
    }
    for key, value in overrides.items():
        literal = json.dumps(value, separators=(",", ":"), allow_nan=False)
        src, n = re.subn(r"(?m)^" + re.escape(key) + r"=[^;]*;",
                         lambda match: key + "=" + literal + ";", src, count=1)
        if n != 1:
            raise ValueError("Missing CAD parameter: " + key)
    return ("// GENERATED CONFIGURATION ONLY: NOT VERIFIED BUILD CAD.\n"
            "// Shaft/holders/cable/physical hardware remain unmeasured.\n" + src)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--preset", choices=sorted(json.loads(EXAMPLES.read_text())["presets"]))
    source.add_argument("--input", type=Path)
    parser.add_argument("--out", type=Path, required=True)
    args = parser.parse_args()
    scad = render(selected_profile(args.preset, args.input))
    args.out.write_text(scad, encoding="utf-8")
    print("Generated reference OpenSCAD:", args.out)


if __name__ == "__main__":
    main()
