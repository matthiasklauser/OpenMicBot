# Compact Z-distance stage — early reuse-first concept

`z_distance_stage.scad` adds a first visual envelope for the axis that
moves the microphone **perpendicular to the guitar speaker grille**. The
intended Z stage is compact enough to fit inside the isolation box without
a motor extending inline behind the microphone.

## Example geometry — do not cut parts to these values

| Parameter | Preview | Confidence |
|---|---:|---|
| Base footprint | 96 × 180 mm | Unverified reference |
| Candidate guide rods | 2 × 8 mm diameter, 160 mm long | Stock not inspected |
| Candidate lead screw | 8 mm diameter, 160 mm long | Pitch, nut and end support unknown |
| Guide rod spacing | 40 mm | Approximate |
| Requested axis stroke | 75 mm | Not validated usable travel |
| Moving carriage | 62 × 55 × 10 mm | Structural design absent |
| Motor side mount | NEMA 17 envelope | Availability and bolt pattern unverified |

## Assembly approach

Two reused round steel guide rods carry the carriage. The center lead screw
provides distance motion, and the stepper sits beside the moving stage with
its axis parallel to the screw. This **requires an unmodeled pulley/belt
coupling**, bearings/thrust support for the screw, a nut mount, belt guard,
tension adjustment and anti-backlash decision. The visible pulley cylinders
are placeholders. The model is NOT operational.

The distance axis should support at least one home switch, end-of-travel
protection, hard limits, cable clamps, and a mechanism to prevent the
microphone assembly being over-driven into the grille. Homing logic is not
implemented.

## Design review gates

1. Confirm actual Prusa MK2 rod length and condition before any cutting.
2. Select lead screw pitch, nut and thrust bearing based on available parts.
3. Establish positive mechanical limits and actual usable travel.
4. Calculate required payload and deflection for pivot + MD 421 + clip + cable.
5. Check full robot enclosure depth with microphone, angled/straight XLR and
   service loop across yaw.
6. Replace boxes with real bearing/linear bushing models and interfaces.
7. Model the motor belt drive and tensioner with real center distances.
8. Check stiffness and acoustic motor-noise coupling.

This is an isolated mechanical envelope, not yet integrated with the
complete front-of-grille XY portal. Its use is **visual and analytical only**.
