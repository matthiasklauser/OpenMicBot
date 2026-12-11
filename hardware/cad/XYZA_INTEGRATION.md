# OpenMicBot v0.3 — integrated XYZA mechanical layout (concept)

This folder contains the OpenSCAD source [`xyza_portal_layout.scad`](xyza_portal_layout.scad).
It places a compact four-axis rig in front of two **vertically stacked** nominal
12-inch guitar speakers. This is a concept-scale spatial model, NOT a cut list,
statically validated machine, firmware or approved manufacturing drawing.

## Coordinate convention

| Logical axis | Direction | CAD coordinate |
|---|---|---|
| X | Horizontal across cabinet, positive right | +X |
| Y | Vertical up/down, positive up | +Y |
| Z | Depth perpendicular to grille, positive away from grille | +Z |
| A | Microphone yaw about vertical line | Rotation about +Y |

**Note:** Previous pivot-only OpenSCAD references use a *local* Z-up
shaft axis. These are exploratory subassemblies, not interchangeable
world coordinates. The v0.3 full-machine convention must be used for new
assembly integration; the old files require joint-axis transforms before
becoming part of a native production CAD assembly.

## Reference dimensions — illustration only

| Geometry | Example |
|---|---:|
| Enclosure inner width × height × depth | 460 × 720 × 300 mm |
| Speaker centers | Y = ±175 mm |
| Speaker outer diameter | 305 mm |
| Front portal uprights | X = ±190 mm |
| Portal top/bottom | Y = ±332 mm |
| XY plane approximate offset | Z = 52 mm |
| X commanded travel | ±120 mm |
| Y commanded travel | ±240 mm |
| Z commanded travel | 30–96 mm |
| Yaw A target | ±60° |

**These values have not been measured on the user's cabinet or isolation
box.** The XY crossbridge, stepper, belt loops, stages and shafts are
reference volumes, not detailed assemblies. The stage can visually overlap
the moving pivot at some settings; a bearing-supported and jointed
mechanical interface has not been engineered.

## Reproducible assets

- `config/mechanical_layout_v03.json` holds the reference dimension
  ledger and axis conventions.
- `scripts/mechanical_layout.py` samples microphone/XLR exterior
  boundaries, plus proposed axis ranges. It does NOT check original clips,
  support arms, flexible cable, grille cone geometry or internal moving parts.
- `software/mechanical_layout.js` mirrors the same basic proxy rules for
  browser rendering. Automated tests cover selected examples, not full
  continuous numerical equivalence.
- `software/xyza_studio.html` runs offline and illustrates the rig from
  four views with pose sliders, exterior wall warnings and preset export.
- `hardware/fusion360/OpenMicBotXYZAConcept.py` creates a reference
  Fusion 360 design using editable sketches and extrusions. It is
  **untested inside Fusion**, contains overlapping envelopes and has no
  full parametric motion joints or valid fastener geometry.

## Run locally

```bash
python3 scripts/mechanical_layout.py --mic SM57 --connector right-angle \
  --x 0 --y 175 --z 50 --a 0
python3 scripts/mechanical_layout.py --mic MD421 --connector straight \
  --x 0 --y -175 --z 96 --a 0
python3 -m unittest discover -s tests -p 'test_*.py'
node tests/mechanical_layout.test.js
```

Open `software/xyza_studio.html` directly (no local web server required)
with `mechanical_layout.js` beside it. In OpenSCAD, open the portal source
and adjust `x_pos`, `y_pos`, `z_pos`, `yaw_deg`, `microphone`, and
`connector`.

## Physical design gates

1. Measure **true enclosure internal** width, height, grille-to-rear depth,
   speaker centers and edge/wall obstructions.
2. Inventory available 2020/2040 extrusion, 400 mm MGN rails, reused Prusa
   rods/lead screws, motors and all carriage hardware.
3. Derive compact X guide rails and vertical Y anti-drop mechanism, including
   load path, holding torque and passive power-off restraint.
4. Redesign the Z carriage to actually carry the yaw cassette in the
   intended full-machine coordinate system.
5. Connect yaw-bearing shaft and manual original-holder adapter using
   designed joints, real fasteners and confirmed clip geometry.
6. Verify all speaker-grille, back-wall, motor, GT2 belt and XLR cable-loop
   swept volumes; record a real cable model and both strain-relief anchors.
7. Test homing/endstops, emergency stop, stepper current and controller
   firmware only after the actual CR10 Mini has been identified.

No powered motion is approved on the basis of v0.3.
