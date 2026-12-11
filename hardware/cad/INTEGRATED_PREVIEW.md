# Integrated yaw pivot scene — v0.2.4

The file [`pivot_integrated_preview.scad`](pivot_integrated_preview.scad)
imports the **separate concept models** for the dual-bearing cassette and
split-clamp metal hub, and displays a simplified motor, two pitch-circle
pulleys, belt path, manually adjustable rail, microphone and cable.

The scene exists to find *gross packaging problems* before hardware is
selected. It is not a mechanically validated model. The microphone bodies
are rectangular envelopes, the original clips are unverified blocks,
and the cable path is a static decorative guide.

## Preview

Open the file with OpenSCAD and change:

- `mic = "SM57" / "MD421" / "e906"`
- `connector = "angle" / "straight"`
- `yaw_deg` and `manual_slide_mm`
- `show_motor`, `show_cable`, `show_enclosure`
- `cabinet_width`, `cabinet_depth`, `cabinet_height`

For a preview STL for inspection:

```bash
openscad -o /tmp/openmicbot-md421-reference.stl \
  -D 'mic="MD421"' hardware/cad/pivot_integrated_preview.scad
```

STL export may include multiple intersecting **reference solids**, and
this does not mean they form one printable object. There is deliberately
no manufacturing STL distribution.

## Current mechanical stack (all millimeters)

| Z interval | Component | Status |
|---|---|---|
| 0–60 | Two-bearing cassette | Modelled concept; fit unresolved |
| 64–73 | GT2 driven pulley envelope | Not tooth-accurate |
| 76–96 | Metal split-clamp shaft hub envelope | Torque connection unverified |
| 96–102 | Hub flange | M4 fastening not engineered |
| 102–109 | Pivot mounting plate | Concept only |
| 109–117 | Manual-length adjustment rail | Concept only |
| 117–126 | Microphone clip carriage | Concept only |

The 8 mm illustrative shaft extends from Z=-10 to Z=102. These values
are coordinated with `scripts/pivot_stack.py`, but the two OpenSCAD
source models are **not parametrically linked**. Changes to any component
must be propagated and validated across files before use.

The example motor is a 42 mm square NEMA 17 envelope with a 20-tooth
pulley driving a 60-tooth rotor pulley at an illustrative 85 mm center
distance. It is deliberately next to the mechanism, not in line with it.

## Known issues

- Top plate and sliding rail fastening interfaces have not been engineered.
- Motor mounting bracket, belt tooth geometry and pulley clamp are absent.
- Cable guide has no physical strain relief or valid bend radius.
- The MD 421 original special clip and e906 original clip are not modelled.
- No hard yaw stops or travel endstop mechanism.
- No wall, carriage or fastener swept-volume validation.
- Fusion 360 native parametric assembly is not yet created.

See `scripts/pivot_cable_preview.py` for a **nonphysical cable path**
radius diagnostic, `scripts/pivot_belt_layout.py` for belt pitch estimates
and `scripts/pivot_stack.py` for one-dimensional axial packaging.

Do not cut stock, print functional load-bearing parts, mount expensive
microphones or energize motors using this concept scene alone.

## e906 packaging correction

The e906 preview now offers `e906_lift_mm = 70` and independently draws
straight or angled downward-facing XLR proxy geometry. This is a **visual
mitigation proposal**, not a functioning or proven universal mount.
The original e906 clip and its support bracket are still missing; the
physical distance from clip to capsule center is unverified. A different
orientation or offset mechanism may be necessary inside a shallow isolation
box. See `INTERNAL_COLLISIONS.md` and issue #4.
