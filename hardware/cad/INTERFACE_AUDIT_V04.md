# OpenMicBot v0.4 — Datum chain and interface audit

**Status:** simulation-only mechanical contract. **Not a motion controller, approved printed part, or manufacturing drawing.**

The new engineering work coordinates:

- The stationary 2x12 portal.
- The Y bridge, its X carriage and the Z distance carriage.
- The yaw cassette bearing arrangement and a proposed right-angle supporting bracket.
- The universal manual microphone holder, represented only by a reference datum.
- Microphone and XLR bounding proxies.

This release provides *interface data and diagnostic conflicts*, **not** a solved structural or kinematic assembly.

## Coordinate and mounting contract

The full-machine frame is unchanged from v0.3:

| Axis | World direction | Parent |
|---|---|---|
| X | Right, along grille | Y bridge |
| Y | Up | Stationary portal frame |
| Z | Away from grille | X carriage |
| A | Yaw about world +Y | Z carriage |

The old pivot-only OpenSCAD components have a **local Z-up** shaft. The transformation to the full-machine frame is a **−90° rotation about X**:

`local (x, y, z) → world (x, z, −y)`

It rotates local +Z to world +Y and local +Y to world −Z.
This transform is shown in `world_interface_preview.scad` and tested in
`tests/test_interface_audit.py`.

**Datum sequence:** frame → Y bridge → X carriage → Z carriage → yaw pivot → original microphone clip. Each joint needs a measured geometric reference, independent motion, end stops and a documented load path. A transform alone does not provide a physical bearing, linear guide or attachment.

## Proposed support interface

`world_interface_preview.scad` draws a right-angle support envelope connecting the Z stage with the locally rotated yaw cassette. The existing 56 × 56 mm, four-hole cassette reference pattern is *not verified* to correspond to the real salvaged stage. Neither the support material, gussets, fastening pattern, tolerances nor deflection is engineered.

The initial bracket dimensions in `config/mechanical_interfaces_v04.json` are **not printable/build-ready dimensions**. The concept requires an adequate fastener load path, real threaded metal hardware, anti-rotation restraint and physical inspection of the original-holder clips.

## Detected fundamental conflict

The unverified yaw cassette is approximated as a 75 mm-deep box, centered at the nominal microphone pivot point. With a 10 mm enclosure margin:

- A commanded nominal pivot distance **Z = 30 mm** places the front of the cassette at Z = −7.5 mm — across the grille plane. **This is rejected by the reference audit.**
- At **Z = 50 mm**, the cassette extends from Z = 12.5 to 87.5 mm, which clears the proxy grille plane in this one test.
- The microphone body and XLR can still hit the rear wall, especially the longer MD 421 with a straight connector.
- The guide/bridge and cassette have no fully verified **internal part-to-part** collision model.

The geometry suggests the bearing cassette may need to be repositioned **behind** the acoustic pivot datum with an offset arm, rather than centered on the capsule. This is a **mechanical redesign investigation**, not justification to move the actual rig closer to the speaker.

The height-adjustable e906 / XLR clip collision identified in v0.2.5 also remains unresolved.

## What was implemented

- `config/mechanical_interfaces_v04.json`: parent datums, local/world rotation, candidate mating planes and explicit blockers.
- `scripts/interface_audit.py`: Python enclosure and static-stage reference-box warnings at a pose or across a sampled move.
- `software/interface_audit.js`: browser equivalent, used in `software/xyza_studio.html`.
- `tests/test_interface_audit.py`, `tests/interface_audit.test.js`, and `tests/test_cross_runtime.py`: regression tests and representative Python/JavaScript warning parity checks.
- `hardware/cad/world_interface_preview.scad`: a world-axis conceptual connection showing the pivot cassette and distance-stage envelopes.

### Run locally

```bash
python3 scripts/interface_audit.py --mic SM57 --connector right-angle --z 30
python3 scripts/interface_audit.py --mic MD421 --connector straight --z 96
python3 -m unittest discover -s tests -p 'test_*.py' -v
node tests/interface_audit.test.js
```

Open `software/xyza_studio.html` in a browser with both adjacent scripts
`mechanical_layout.js` and `interface_audit.js`. It does **not** talk to USB or motors.

## Critical missing information

Actual isolation box inner width/height/depth, grille surface and speaker centers; rail type and carriage blocks; original SM57, MD 421 and e906 clip mounting datums; microphone acoustic capsule centers; connected XLR and cable envelopes; available 2020/2040 extrusion hardware; real bearing, shaft and screw supports.

The worksheet `hardware/measurement_template_v04.csv` can capture these measurements later. None have been verified against hardware in this release.

## Approval rules

Passing GitHub Actions means the **reference source compiles and its unit tests pass**. It does NOT prove that CAD is printable, bolt fits are correct, the bracket can carry load, cable strain relief works, or physical motion is safe.

**No physical robot should be energized, cut, or assembled using this concept as approved instructions.** Continue with measured CAD, mechanical stops, passive Y-axis fall protection and complete cable sweep before the firmware phase.
