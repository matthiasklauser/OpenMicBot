# Canonical v0.9 scene geometry → OpenSCAD proxy export

**Experimental design reference only.** This utility generates 3D OpenSCAD
axis-aligned bounding boxes directly from the **same Python v0.9 geometry
report** used to check enclosure limits, capsule offsets and XLR proxies.
It deliberately does not pretend the rectangular boxes are printable parts.

## Why this exporter?

Older `hardware/cad/parametric_rig.scad` and `xyza_portal_layout.scad`
contained independent hard-coded placements. Even when the input cabinet
dimensions matched, CAD boxes and the v0.9 UI might not describe exactly
the same warning geometry.

`scripts/export_scene_scad_v09.py` invokes
`scripts.geometry_v09.check(scene, contract, pose)` and renders its
`aabbs_mm` directly. The resulting component centers, minima/maxima and
warnings therefore share the same source as the v0.9 Python/JavaScript
enclosure checks.

### Example from a built-in cabinet layout

```bash
python3 scripts/export_scene_scad_v09.py \
  --preset horizontal_2x12 --mic MD421 --connector right-angle \
  --pose 175 0 60 15 \
  --out /tmp/omb-canonical.scad \
  --report /tmp/omb-canonical-warnings.json
```

Open `/tmp/omb-canonical.scad` in OpenSCAD. The canonical report JSON
contains component minima/maxima, microphone capsule world coordinate,
nominal yaw-axis coordinate, warnings and explicit
`safe_motion_approved: false`.

### Imported v0.9 scene

Export a v0.9 JSON scene from **Parametric Rig Studio** or **XYZA Scene
Viewer**, then run:

```bash
python3 scripts/export_scene_scad_v09.py \
  --input openmicbot-scene-v09.json \
  --out /tmp/omb-custom-v09.scad
```

The importer rejects unknown schema, missing finite position, or files
claiming verified/hardware-enabled status. It never writes to firmware,
serial ports or hardware.

## Model meaning and known limitations

- Bounding boxes are **world-axis envelopes**. A rotated microphone is
  represented by its enclosing AABB, *not* a rotated solid mesh. The
  depiction may overestimate collisions and does not model self-contact.
- Speaker circles are nominal flat discs at the grille plane. They are
  **not** physical speaker CAD or grille clearance verification.
- Stage, frame, pivot cassette, microphone and XLR use the shared
  unmeasured reference coordinates, with no assembled bearing or clips.
- For capsule offsets, a green sphere denotes the nominal computed
  capsule position and a smaller amber sphere denotes the yaw axis; neither
  is verified to match an actual microphone capsule.
- No cable bend, mass, inertia, fastener loads, actual rail/lead screw
  attachment, continuous collision solver, tolerance or mechanical
  manufacturability study is performed.
- Export files are for **review only**, not instructions to fabricate,
  connect power or move motors.

The older visual CAD models remain as legacy illustrative concepts.
When they disagree with a v0.9 report, inspect rather than silently
forcing equivalence; the v0.9 AABB report is the advisory common
geometric contract for these generated reference solids.

## Automated checks

```bash
python3 -m unittest tests.test_scene_scad_v09 -v
```

GitHub Actions generates and compiles fast CSG outputs for all four
preset cabinet sizes, uploading the SCAD sources and JSON reports for
inspection. Passing CI means those artifacts parse and compile, **not**
that the real robot is safe or ready to manufacture.

Related work item: [Issue #23](https://github.com/matthiasklauser/OpenMicBot/issues/23).
