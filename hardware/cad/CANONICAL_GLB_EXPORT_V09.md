# glTF 2.0 GLB — Canonical scene mesh exports (v0.9)

**Status: reference 3D geometry only, not a physical digital twin or production CAD.**

OpenMicBot can now produce an actual binary **GLB** 3D scene from the
shared v0.9 geometry kernel, without network packages, CAD applications
or access to CR-10 Mini hardware.

## Generate a sample 3D scene

```bash
python3 scripts/export_scene_glb_v09.py \
  --preset vertical_2x12 --mic SM57 --connector right-angle \
  --pose 0 175 60 15 \
  --out /tmp/openmicbot-reference.glb
```

Or export an unverified v0.9 scene from **Parametric Rig Studio** or
**XYZA Scene Viewer** and generate from that exact profile:

```bash
python3 scripts/export_scene_glb_v09.py \
  --input openmicbot-scene-v09.json \
  --out /tmp/openmicbot-custom.glb
```

Open the GLB with a glTF 2.0-compatible 3D viewer or Blender. All content
is embedded in the binary file; no CDN or remote asset is needed to
inspect it in an installed viewer.

## Source and coordinate system

- The exporter invokes `scripts.geometry_v09.check()`; its
  world-aligned component boxes and capsule/yaw positions are the source
  of truth.
- Machine world coordinates: **+X right, +Y up, +Z away from grille**.
- OpenMicBot geometry uses millimeters; glTF recommends **meters**.
  Every node translation and scale is therefore multiplied by 0.001.
- The model includes frame/gantry, carriage, distance stage, yaw cassette,
  mic/XLR proxies, per-speaker round discs, translucent outer enclosure
  and distinct nominal capsule/yaw markers.
- The glTF scene extras preserve warning codes, `safe_motion_approved:false`
  and `physically_verified:false`.

## Important limitations

The 3D meshes are primarily **axis-aligned bounding boxes**, even for a
yaw-rotated microphone. Such boxes may look larger than real components.
There is no original microphone clip geometry, GT2 drive, flexible cable
sweep, physically mated mechanical joints, verified bearing/shaft, or
continuous collision test. The colored capsule marker is a calculation,
not a measured acoustic capsule.

These meshes are useful for reviewing packaging and building future orbit,
pan and zoom interfaces. They **do not** satisfy the full Issue #24 requirement
for a CAD-derived Three.js scene and safe swept-volume review. Issue #24
must remain open.

## Automated checks

```bash
python3 -m unittest tests.test_scene_glb_v09 -v
```

The CI pipeline exports a GLB from each of four example cabinets. Binary
header, aligned GLB chunks, mesh accessors, units, microphone variants,
warnings and capsule offset are checked. Success is **not** a physical
manufacturing or motion-control approval.
