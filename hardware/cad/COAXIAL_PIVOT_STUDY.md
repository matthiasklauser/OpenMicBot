# v0.5 — Coaxial yaw packaging study

**Status: conceptual feasibility only.** No completed engineering assembly, manufacturing model, or permitted physical movement.

The v0.4 audit showed a 75 mm-deep bearing-cassette proxy centered on the uncalibrated capsule datum can penetrate the grille plane at a nominal 30 mm microphone distance. This study explores an alternative architectural principle, not a finished replacement.

## The essential kinematic rule

For a single revolute yaw joint around world **Y**, the capsule travels a circle around the joint axis unless its **X and Z position coincides with the shaft axis**. Moving the bearing **shaft axis** rearward by a depth offset is **not capsule-centered yaw**. An offset link attached to an ordinary displaced shaft does not fix that; it rotates the capsule around the displaced axis.

Possible architectures are:

1. **Coaxial yaw with vertically separated support.** Keep the shaft line through the capsule's nominal X/Z datum; relocate bearing housing, pulley and load-bearing structure in **Y**, and the motor laterally/deeper into the enclosure, while maintaining a belt plane normal to Y.
2. **Smaller concentric bearing and pulley.** Smaller *radial* envelopes reduce the minimum depth required, but bearing radial/axial load ratings, shaft deflection and pulley torque must be engineered.
3. **Remote-center linkage.** A verified kinematic linkage or controlled multi-axis coordination could create a virtual center with an off-axis physical bearing, but this is **not** what the existing four-axis concept or firmware implements. It is not assumed in these tests.

The analyzed reference configurations all keep the yaw axis coaxial in X/Z. Their envelope sizes are not confirmed purchasable parts.

## Illustrative comparison at Z=30 mm, 10 mm grille margin

| Candidate | Bearing radial envelope | Driven pulley outside diameter | Bearing/pulley-only minimum nominal capsule Z | Implication |
|---|---:|---:|---:|---|
| Earlier centered cassette | 75 mm | 42 mm | 47.5 mm | Front interference at 30 mm |
| Slim coaxial, nominal 20T→40T (2:1) | 24 mm | 28 mm | 24 mm | Circular envelopes could clear at 30 mm; **not a complete assembly** |
| Slim coaxial, nominal 20T→60T (3:1) | 24 mm | 42 mm | 31 mm | Driven-pulley envelope fails the 10 mm nominal grille margin by 1 mm |

Numbers are **design exercises**, not manufacturer dimensions, manufacturing tolerances or a request to buy parts. Belt flange diameter and a real drive guard could be larger. 2:1 is a candidate alternative to the earlier 3:1 target; torque and resolution remain unverified.

## Crucial e906 exception

A vertical e906 body plus downward-facing XLR proxy can still contact the bearing support and pulley even if those solids move **below** the capsule. The new reference sampler intentionally exposes such contact. Do not equate solving the grille-plane problem with solving original clip, e906 or cable clearance.

## Run the study

```bash
python3 scripts/pivot_feasibility.py --candidate legacy_centered_cassette
python3 scripts/pivot_feasibility.py --candidate slim_spindle_2to1 --mic SM57
python3 scripts/pivot_feasibility.py --candidate slim_spindle_3to1
python3 scripts/pivot_feasibility.py --candidate slim_spindle_2to1 --mic e906 --connector straight
python3 -m unittest discover -s tests -p 'test_*.py'
```

Open `hardware/cad/coaxial_yaw_options.scad` in OpenSCAD, select
`candidate = "legacy"`, `"slim2"` or `"slim3"`, and vary
`pivot_z`/mic/connector. It contains **proxies** only, without an
engineered support arm, joints, original clips or cable.

## Physical engineering and acceptance gates

- **Vertical separation:** quantify moment from clip, microphone and cable to lower bearing. Confirm real precision shaft and two-bearing support with physical thrust retention. A narrow spindle with a long cantilever can be worse mechanically than the larger earlier cassette.
- **Motor drive:** define actual pulley outside flange dimensions, belt pitch/stock length, wrap, guarding and 2:1 vs 3:1 resolution/torque tradeoff.
- **E906 support:** design original clip interface that keeps side-address acoustic center on Y-axis without overhanging XLR/bearing, using manufacturer dimensions and real cable boot.
- **Stage mounting:** establish a real connection to the moving Z carriage and avoid the cabinet's back wall and the Y bridge across the full travel.
- **Enclosure:** measure real isolation box, grille standoff, baffle/cone, service-loop cable length and both connector insertion paths.
- **Motion safety:** Y anti-drop; hard limits for yaw/Z; physical emergency stop; mechanical retention and a complete swept-volume check.
- **Fusion 360:** replace concept envelope cylinders and boxes with a genuinely constrained native assembly, real fasteners and real manufacturers' connector/clip drawings.

**An empty warning list is not proof of fit or safe travel.** The motor/shaft
positions in this document must not be copied directly into a hardware build.
