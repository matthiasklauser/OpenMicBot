# OpenMicBot release readiness — software vs physical engineering

**This is a release process document, not a physical machine certificate.**
Issue #33 tracks making build/test evidence explicit before a public
hardware-ready release.

## Two separate tracks

| Track | Source of evidence | What it proves |
|---|---|---|
| Software development CI | Python/Node tests, browser smoke, OpenSCAD source and reference meshes | The conceptual source and test runner executed successfully |
| Physical system verification | Actual measured parts, engineering review, safety/interlock experiments, qualified assembly | Physical fit and safe operation *might* be considered after independent sign-off |

A successful GitHub Actions run **never sets** the second track to approved.

## Version and artifact policy

Development builds such as v0.9.0-dev contain offline reference models,
not manufactured hardware. Releases should include a version, changelog,
available source archives, explicit product scope and a link to this checklist.

The existing GitHub Actions workflow uploads conceptual STL/CSG/profile JSON
review artifacts. Those STLs are **not production parts**. Use explicit
file names and retention; do not describe them as validated manufacturing files.

Before a future software-only release, ensure:

- [ ] All code/tests pass on the exact release-tag commit.
- [ ] The user manual, README, compatibility table and known limitations match that commit.
- [ ] Offline HTML/JS pages and import/export scenes load in representative browsers.
- [ ] All tracked Issues that the release claims to solve have validated completion evidence.
- [ ] Any unverified physical features are described as *reference concepts*.
- [ ] A source-code/hardware license is selected by the owner (tracked #32).
- [ ] If signed release artifacts are used, verify signing keys and hashes using a separate reviewed process.

## Required physical release gates (not passed)

See [`config/release_gates_v1.json`](../config/release_gates_v1.json).
These are `unknown` until physical evidence exists. Use
`evidence_submitted` only with a real evidence reference, reviewer and
review date. It still **does not** mean certified safe. The evaluator always
returns `powered_motion_authorized:false`.

- Accurate isolation enclosure and grille offsets.
- Three actual original microphone clips and capsule positions; confirm MD421 generation.
- Actual X/Y/Z/A mechanical limits, homing, hard stops, positive retention.
- Independent Y-axis anti-drop with power off.
- Accessible electrical E-stop, PSU/controller wiring and driver mapping.
- Shaft and bearing load path, hub, fasteners, flexural stiffness.
- Actual XLR strain relief, service loop, minimum cable bend radius.
- Collision sweeps across the complete mechanism and cable volume.
- Recovery after power loss, endstop failure or motor stall.
- Acoustic repeatability and measured alignment tolerances.
- Independent physical engineer/owner build review.

Run:

```bash
python3 scripts/release_gate.py --output /tmp/openmicbot-release-gates.json
python3 -m unittest tests.test_release_gate -v
```

The report is descriptive, not an action to authorize machinery.

## Compatibility and evidence matrix

| Environment | Current source support | Real compatibility |
|---|---|---|
| Node.js 22 (CI) | Unit tests | Covered by CI |
| Python 3 (CI) | Reference geometry, configuration and audit scripts | Covered by CI |
| Headless Chrome (CI runner) | Offline Studio DOM smoke | Automated smoke, not complete UX |
| Firefox | Conceptual HTML pages | Manual verification pending (#26) |
| Safari on macOS Catalina (older Mac) | Offline HTML expected where supported | **Not verified** (#26) |
| OpenSCAD on CI Linux | Reference models compile/render | No physical dimension/print fit |
| Fusion 360 native assembly | Concept generator source included | **Not run or verified in Fusion** (#21) |
| CR-10 Mini controller hardware | Speculative X/Y/Z/E reuse concept | **Not inspected; no powered motion** (#20, #28) |
| Cubase | Preset/workflow concept only | **No DAW integration** (#30) |

## Approval boundaries

Do not move work from *source CI passed* to *mechanically ready* in GitHub Issues
without real hardware evidence. The owner-created static release gate template
is designed to remain entirely unverified until real work is performed.

References: #18 Y anti-drop; #19 E-stop/endstops; #22 original microphone
holders; #23 unified geometry; #26 browser QA; #32 licenses; #33 release gates.
