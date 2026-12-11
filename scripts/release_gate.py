#!/usr/bin/env python3
"""OpenMicBot v1.0 release evidence audit — advisory report only.

CI checks software sources and mock CAD. This script checks whether a human
provided evidence for each physical gate; it NEVER certifies that evidence,
manufacturing quality, electronics or powered robot motion is safe.
"""
import argparse
import json
from pathlib import Path

DEFAULT=Path(__file__).resolve().parents[1]/"config"/"release_gates_v1.json"
REQUIRED={
    "enclosure_measured","original_clip_sm57","original_clip_md421",
    "original_clip_e906","axis_limits","y_passive_antidrop","emergency_stop",
    "controller_board_verified","bearing_shaft_load","cable_strain_relief",
    "mechanical_collision_sweep","power_failure_test","audio_repeatability",
    "physical_safety_signoff",
}


def evaluate(source):
    if (source.get("schema")!="openmicbot.release_gates.v1" or
        source.get("units")!="mm" or
        not isinstance(source.get("entries"),list)):
        raise ValueError("Invalid release gates v1 schema")
    entries=source["entries"]
    ids=[g.get("id") for g in entries]
    if set(ids)!=REQUIRED or len(ids)!=len(set(ids)):
        raise ValueError("Missing or duplicate required release gate")
    counts={"unknown":0,"blocked":0,"evidence_submitted":0}
    blocking=[]
    evidence_review=[]
    for gate in entries:
        status=gate.get("status")
        if status not in counts:
            raise ValueError("Invalid gate status: "+str(status))
        counts[status]+=1
        if status!="evidence_submitted":
            blocking.append(gate["id"])
        else:
            if not all(isinstance(gate.get(k),str) and gate[k].strip()
                       for k in ("evidence","reviewer","review_date")):
                raise ValueError("Evidence submitted without reference/reviewer/date: "+gate["id"])
            evidence_review.append(gate["id"])
    all_submitted=not blocking
    return {
        "schema":"openmicbot.release_audit.v1",
        "target":source.get("release_target"),
        "total_gates":len(entries),
        "status_counts":counts,
        "blocked_gates":sorted(blocking),
        "submitted_evidence_pending_independent_review":sorted(evidence_review),
        "all_evidence_submitted":all_submitted,
        "physical_signoff_confirmed_by_software":False,
        "powered_motion_authorized":False,
        "manufacturing_approved":False,
        "source_ci_may_be_green_independently":True,
        "disclaimer":"Offline evidence completeness is not physical validation or permission to operate motors."
    }


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--file",type=Path,default=DEFAULT)
    parser.add_argument("--output",type=Path)
    args=parser.parse_args()
    source=json.loads(args.file.read_text(encoding="utf-8"))
    report=json.dumps(evaluate(source),indent=2)+"\n"
    if args.output:args.output.write_text(report,encoding="utf-8")
    print(report,end="")


if __name__=="__main__":
    main()
