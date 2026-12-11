#!/usr/bin/env python3
"""Multi-pose pivot packaging feasibility matrix (NOT safe-motion approval).

Samples the *existing* uncalibrated v0.5 AABB study at a deterministic
set of enclosure poses and reports all warnings. No controller connection,
cable dynamics, original clips or verified geometry are included.
"""
import argparse
import itertools
import json
from collections import Counter
from pathlib import Path
try:
    from scripts.pivot_feasibility import load_study, evaluate
    from scripts.mechanical_layout import load_config
except ModuleNotFoundError:
    from pivot_feasibility import load_study, evaluate
    from mechanical_layout import load_config

try:
    from scripts.export_rig_scad import selected_profile
    from scripts.profile_adapter import adapt
except ModuleNotFoundError:
    from export_rig_scad import selected_profile
    from profile_adapter import adapt

DEFAULT_SAMPLE_AXES = {
    "x": (-120, 0, 120),
    "y": (-175, 175),
    "z": (30, 50, 96),
    "a": (-60, 0, 60),
}


def sample_axes_for_layout(cfg):
    """Sample each configured speaker center plus the user-defined axis extremes."""
    t=cfg["travel"]
    x=tuple(sorted(set([t["x_min"],(t["x_min"]+t["x_max"])/2,
                       t["x_max"]] + [p[0] for p in
                                     cfg["cabinet"].get("speaker_centers_xy",[])])))
    y=tuple(sorted(set(cfg["cabinet"]["speaker_centers_y"])))
    z=(t["z_min"],(t["z_min"]+t["z_max"])/2,t["z_max"])
    a=(t["a_min"],(t["a_min"]+t["a_max"])/2,t["a_max"])
    return {"x":x,"y":y,"z":z,"a":a}


def matrix(study=None, layout=None, sample_axes=None):
    study = study if study is not None else load_study()
    layout = layout if layout is not None else load_config()
    axes = sample_axes or DEFAULT_SAMPLE_AXES
    if set(axes) != {"x", "y", "z", "a"}:
        raise ValueError("all four XYZA dimensions required")
    if any(not values for values in axes.values()):
        raise ValueError("empty sampling axis")
    positions = [dict(zip(("x", "y", "z", "a"), values)) for values
                 in itertools.product(*(axes[k] for k in ("x", "y", "z", "a")))]
    results = []
    for candidate in study["candidates"]:
        for mic, connector in itertools.product(
                ("SM57", "MD421", "e906"), ("straight", "right-angle")):
            warnings = Counter()
            first = {}
            n_warn = 0
            for pose in positions:
                r = evaluate(study, layout, candidate, pose, mic, connector)
                observed = sorted(set(r["wall_warnings"] +
                                      ["contact:" + c for c in r["proxy_contacts"]]))
                if observed:
                    n_warn += 1
                for event in observed:
                    warnings[event] += 1
                    first.setdefault(event, pose)
            results.append({
                "candidate": candidate,
                "microphone": mic, "connector": connector,
                "sampled_poses": len(positions),
                "poses_with_proxy_warnings": n_warn,
                "warning_frequency": dict(sorted(warnings.items())),
                "first_example_poses": dict(sorted(first.items())),
                "all_sampled_poses_clear": n_warn == 0,
                "verified_safe_for_motion": False,
            })
    return {
        "schema": "openmicbot.feasibility_matrix.v0.6",
        "sample_axes_mm_and_degrees": {k: list(v) for k, v in axes.items()},
        "scenario_count": len(results),
        "results": results,
        "engineering_readiness": "BLOCKED",
        "limitations": [
            "Simplified bounding-box study: no real clip or connector STEP",
            "AABB contact checks overestimate some rotated solids",
            "No physically valid cable sweep or strain relief",
            "Only selected points: never continuous or exhaustive clearance",
            "No physical dimensions, motor limits or fastening verification",
            "Do not use these results to enable hardware motion",
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, help="Optional JSON report path")
    src=parser.add_mutually_exclusive_group()
    src.add_argument("--preset",help="A v0.7 example profile name")
    src.add_argument("--input",type=Path,help="A custom Studio exported rig profile")
    args = parser.parse_args()
    if args.preset or args.input:
        cfg=adapt(selected_profile(name=args.preset,input_path=args.input))
        report_obj=matrix(layout=cfg,sample_axes=sample_axes_for_layout(cfg))
        report_obj["rig_profile_source"]=args.preset or str(args.input)
    else:
        report_obj=matrix()
    report = json.dumps(report_obj, indent=2)
    if args.out:
        args.out.write_text(report + "\n", encoding="utf-8")
    print(report)


if __name__ == "__main__":
    main()
