# Parametric rig profiles — v0.7

OpenMicBot must support **different cabinets and isolation enclosures**. A fixed
460 × 720 × 300 mm layout was only an early numerical example; it is **not**
the intended standard size, and those values remain unmeasured.

This version introduces a separate, editable rig-profile layer with
independent enclosure dimensions, speaker centers, structural envelope
dimensions and axis ranges. The same profile can produce an offline
interactive preview and an OpenSCAD reference scene.

## Offline Studio — without measuring anything

Open `software/parametric_studio.html` in a browser. Keep
`rig_profiles.js`, `rig_presets.js` and `parametric_studio.js` in the
same folder. It works without a web server, USB connection, GitHub Pages or
internet.

Choose one of four **illustrative examples**:

| Example | Internal enclosure (mm) | Speaker centers (mm) |
|---|---|---|
| Compact 1×12 | 430 × 450 × 330 | (0, 0) |
| Vertical 2×12 | 460 × 720 × 300 | (0, −175), (0, +175) |
| Horizontal 2×12 | 790 × 450 × 330 | (−175, 0), (+175, 0) |
| 4×12 | 790 × 790 × 350 | (±175, ±175) |

These are **examples**, not specifications of real cabs. The original
speaker diameter of 305 mm is also an illustrative nominal envelope.

You can edit any of these:

- Enclosure internal width, height, grille-to-rear depth and clearance margin.
- Arbitrary **1 to 16 speakers**, each with its own horizontal X,
  vertical Y and visible diameter, including asymmetric positions.
- Gantry profile, edge inset, front standoff, bridge, X carriage,
  depth-stage and pivot-cassette envelope dimensions.
- Independent X/Y/Z/A candidate travel limits, which are *not*
  motor/homing parameters.
- Preview pose and target speaker.

The preview follows those dimensions rather than imposing a fixed 2×12
geometry. Use the **Calculate suggested bounds** button to inspect basic
geometric travel limits. It never silently overwrites your own range
settings; choose **Apply suggestions** explicitly to update the *offline*
profile. The suggestions consider enclosure dimensions and pivot-cassette
outer-box clearance, not drive mechanics or actual homing hardware.

Export a JSON profile and import it to continue editing. Only valid
`openmicbot.rig_profile.v1` files with `verified:false` and
`hardware_enabled:false` may be imported. Import does not establish
physical validation or turn a file into firmware machine settings.

## OpenSCAD generation

The OpenSCAD preview in `hardware/cad/parametric_rig.scad` supports a
variable number of speaker positions. Generate a standalone reference CAD
file from a built-in example:

```bash
python3 scripts/export_rig_scad.py \
  --preset horizontal_2x12 \
  --out /tmp/openmicbot-horizontal.scad
```

Or export any custom profile from the browser and convert it:

```bash
python3 scripts/export_rig_scad.py \
  --input openmicbot-custom-rig.json \
  --out /tmp/openmicbot-custom.scad
```

Open the output in OpenSCAD to inspect or edit the resulting conceptual
geometry. It is not a printer-ready, validated component assembly.

## Why separate dimensions from hardware calibration?

A rig profile describes **desired fit and reference geometry**. A machine
calibration records **measured travel**, real guide/lead-screw pitches,
homing/endstops, acoustic capsule alignment and cable motion limits.

Changing the profile does **not** make a physical machine larger, lengthen
a reused 400 mm rail, create motor steps, select bearings or prove the XLR
will fit. Example layouts may flag impossible mechanical configurations.
These warnings are useful instead of hiding incompatible dimensions.

## Known limitations

- The configurable preview checks **coarse enclosure and structural outer
  bounds**, speaker-circle presence and hypothetical candidate-axis ranges.
  It does NOT include detailed microphone bodies, original holders, XLR or
  flexible cable collisions in this new size configurator.
- The older `xyza_studio.html` and Python v0.3/v0.6 studies retain their
  original illustrative values and are **not dynamically linked** to a
  custom rig JSON profile.
- Parametric CAD does not implement actual joints, structural bending,
  bearings, fastener fits, print tolerances or any physical safety device.
- A collision warning may overestimate or miss true physical interference.
  No empty warning list authorizes motion.
- Default dimensions are not claims about the user's isolation cabinet.

## Future interface contract

The next step is to feed a selected profile into the **same** mic/XLR,
gantry and cable collision engine, and eventually use measured, calibrated
hardware limits to restrict possible poses. That requires explicit migration
of older hard-coded scripts; their output must not be presented as if it
were already profile-dependent.

For v0.7, this configuration layer is intentionally independent of
motor firmware, and every exported file remains marked unverified.

## Use custom profiles in the Python geometry matrix

The existing Python feasibility matrix can now read the same editable rig
profiles. Built-in examples:

```bash
python3 scripts/feasibility_matrix.py --preset compact_1x12 --out /tmp/compact-matrix.json
python3 scripts/feasibility_matrix.py --preset horizontal_2x12 --out /tmp/horizontal-matrix.json
```

Or an exported profile:

```bash
python3 scripts/feasibility_matrix.py --input openmicbot-custom-rig.json --out /tmp/custom-matrix.json
```

Its sample positions are derived from the chosen travel bounds plus every
individual speaker X/Y center, so scenario count varies with speaker layout.
The matrix still uses **historic, uncalibrated microphone/XLR dimensions** and
hypothetical pivot parts. It is not a continuous collision check or safe
movement permission.

## Generate a v0.9 report-driven OpenSCAD proxy

The original profile-driven `parametric_rig.scad` is an older illustrative
layout. For a scene-derived reference that matches the canonical v0.9 AABB
warning engine, use `scripts/export_scene_scad_v09.py` instead. See
[`CANONICAL_SCENE_EXPORT_V09.md`](CANONICAL_SCENE_EXPORT_V09.md).
The v0.9 exporter checks a complete unverified scene, including mic, XLR,
yaw datum and manual capsule offset. It still cannot certify actual part fit.
