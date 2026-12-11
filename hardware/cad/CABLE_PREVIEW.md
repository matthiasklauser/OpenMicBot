# Cable routing preview — deliberately nonphysical model

The XLR cable must NOT be omitted from the mechanical envelope. The interactive
studio currently draws a cosmetic route. This tool is a separate **numerical
concept check** that samples a proposed cable centerline as the mic yaws.

```bash
python3 scripts/pivot_cable_preview.py --mic md421 --connector straight
python3 scripts/pivot_cable_preview.py --mic e906 --min-bend-radius 50
python3 -m unittest discover -s tests -p 'test_*.py'
```

## Model

- Cable starts from an **assumed** connector exit (SM57 and MD 421 rearward,
  e906 downward) and ends at a fixed strain-relief anchor.
- Each yaw angle produces a cubic Bezier centerline with two invented control
  points. The resulting curvature is calculated analytically and sampled.
- User-supplied minimum centerline bend radius is compared with this geometric
  curve. It is **not the allowable bend radius of an actual cable**.
- The model checks ONLY enclosure outer planes, not the microphone, original
  clip, GT2 belts, motor, carriage, grille geometry or flexible cable volume.
- The cable does not follow a physically validated elastic equilibrium,
  cannot be assumed to have constant length or contact behavior, and has no
  realistic connector boot or strain-relief stiffness.
- All dimensions and anchor positions are illustrative until the enclosure
  and cable are identified.

This is useful for visualizing obvious conflicts and collecting interface
parameters. It is **NOT a safe-motion check** and must not automatically
enable motors.

## Engineering next gates

1. Select the actual straight/angle XLR models and import connector STEP
   geometry from the manufacturer.
2. Model the entire original-holder and microphone mounting envelope.
3. Identify the real cable diameter, minimum bend-radius specification and
   the location of two separate strain-relief anchors.
4. Choose feasible guide points, test actual cable motion manually over
   each axis and document a **constant-length** envelope.
5. Check full 3D swept-volume collisions and provide mechanical covers for
   exposed drive components.
6. Only then link cable-envelope warnings into the digital twin.

Issue #3 tracks these requirements.
