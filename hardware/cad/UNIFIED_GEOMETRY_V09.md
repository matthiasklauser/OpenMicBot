# OpenMicBot v0.9 unified parameter-driven geometry kernel

**Issue #23 — partial architectural milestone.** The new canonical
scene contract is `config/geometry_contract_v09.json`. It contains
unverified microphone/XLR dimensions and a shared warning taxonomy,
bundled as `software/geometry_contract_v09.js` for offline browsers.
`software/geometry_v09.js` and `scripts/geometry_v09.py` calculate the
same conceptual volume warnings from a **scene version 0.9**.

## Coordinates and representation

- World X: horizontal along cabinet grille, right-positive.
- World Y: upward, vertical.
- World Z: away from grille toward cabinet rear.
- World A: yaw about world +Y, degrees.

A scene JSON contains:
```json
{
  "schema": "openmicbot.scene.v0.9",
  "units": "mm",
  "verified": false,
  "hardware_enabled": false,
  "rig": { "enclosure": {}, "speakers": [], "structure": {}, "travel": {} },
  "microphone": "SM57",
  "connector": "right-angle",
  "manual_capsule_offset_mm": [0, 0, 0],
  "pose": { "x": 0, "y": 175, "z": 50, "a": 0 }
}
```

`rig` uses the full `openmicbot.rig_profile.v1` data model;
the field values above are *illustrative*, not a complete example rig.
Use Parametric Studio to export a valid full example, or use
`config/rig_profiles_v1.json` as a starting point.

`manual_capsule_offset_mm` is the proposed X/Y/Z capsule position
relative to the mechanical yaw axis **before rotation**; a nonzero radial
X/Z displacement causes `alignment:capsule_off_axis`. Rotating it around
Y highlights how the acoustic center would follow an arc. Zero is the
mathematical *assumption*, **not** a measured mic alignment.

## Advisory warnings

The unified warning prefix is:

- `axis_range:x|y|z|a` — reference position outside proposed travel.
- `enclosure:<component>:<axis>_low|high` — axis-aligned component
  bounding volume reaches through the enclosure clearance margin.
- `speaker:<number>:outside_outline` — nominal speaker circle extends
  beyond the cabinet outline.
- `alignment:capsule_off_axis` — assumed acoustic capsule offset in XZ
  from yaw axis.

Components include fixed portal, bridge, carriage, distance stage, yaw
cassette and simplified SM57/MD421/e906 plus straight/right-angle XLR.
The UIs and Python expose **the same reference warning IDs** and
numerically equivalent component bounds at representative poses. Note
that there is **no** actual collision test among those components,
no cable or clip model, no real drive, no continuous swept-volume proof,
and no mechanical strength calculation.

## Browser integration

`software/parametric_studio.html` now reads the unified kernel and
editable capsule alignment X/Y/Z values in its advanced panel. It can
export v0.9 JSON scenes and import both new scenes and legacy v0.7
rig-profile files. A legacy import displays a warning that the assumed
zero capsule offset was not measured.

The old 2D studio, XYZA Studio, earlier Pivot Lab and historical Python
feasibility tools are deliberately **not yet migrated**; they retain their
earlier geometry contracts and are still useful as historical references.

## Command-line checks

```bash
node tests/geometry_v09.test.js
node tests/scene_profile_v09.test.js
python3 -m unittest tests.test_geometry_v09 -v
python3 scripts/geometry_v09.py --preset horizontal_2x12 --mic e906 --connector straight
python3 scripts/export_rig_scad.py --input openmicbot-scene-v09.json --out rig-preview.scad
```

The Python/JS cross-runtime test covers all four preset layouts,
three microphones, both connector types across selected poses, and
off-axis capsule adjustment. Passing these tests means only that the
programs agree about the proxies, not that those proxies match physical
parts.

## Remaining work in #23

- Migrate historical interfaces and Python checks to this kernel and
  remove duplicate legacy computations safely.
- Build a central CAD geometry export using the exact same assembly
  transform data, including mic holder/clip details.
- Introduce full part-contact and cable routing constraints, and verify
  the continuous swept envelope.
- Establish actual measured clip, bearing, pulley and enclosure values.

**No physical robot may be energized or built from these reference
proxies.** A verified safe-motion report is always false.
