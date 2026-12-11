# Original clip holder: generic capsule-centered manual alignment (v0.9)

**Status: mathematical planning aid only, not a holder design.**

SM57, MD 421 (actual generation unknown) and e906 must retain their
manufacturer's **original microphone clips**. The project needs adjustable
and mechanically locked manual mounting so the physical **A** yaw axis
passes through the *actual* acoustic capsule center, whatever the
enclosure/cabinet dimensions and chosen microphone.

## Data flow

1. Measure the original clip geometry and acoustic capsule coordinates.
   Enter those as three-axis (X horizontal, Y up, Z behind grille)
   values into `config/calibration_template_v06.json`.
2. Measure the real clip attachment datum in exactly the same coordinate
   frame. Fill `clip_attachment_reference_mm` and identify the original
   clip and its actual mounting threads.
3. Enter the chosen manual-adjustment carriage's **verified independent**
   X/Y/Z travel limits into `config/holder_adjustment_v09.json`.
4. Run the advisory alignment solver:

```bash
python3 scripts/holder_alignment_v09.py --mic SM57
python3 scripts/holder_alignment_v09.py --mic MD421
python3 scripts/holder_alignment_v09.py --mic e906
```

By design, the current reference data is unknown/null, so each command
prints `BLOCKED_MISSING_MEASUREMENTS`. **No default adjustment values
or motor travel are invented.** The solver is useful for arbitrary
cabinet/microphone/clip dimensions, not a single 2×12 setup.

## Kinematic model

Let `C` be the *measured* capsule position relative to the original
clip datum at yaw zero, and `D` be that clip's measured mounting-reference
offset from the desired yaw axis. The required independent manual
adjustments are:

```text
ΔX = -(C.x + D.x)
ΔY = -(C.y + D.y)
ΔZ = -(C.z + D.z)
```

The proposed holder is *only geometrically within its adjustment range*
if each delta lies within its own measured mechanical range.
This model assumes the local clip datum and stage translations use the
same world-parallel zero-yaw coordinate system. Thread, washer, clamp
and clearance stacks are NOT derived from these equations.

If a capsule is radially displaced by `r = hypot(C.x + D.x, C.z + D.z)`
from a plain vertical yaw axis, it follows a circle. Between yaw
endpoints `θ₁` and `θ₂`, its displacement is
`2r * |sin((θ₂-θ₁)/2)|`. A moved shaft axis is **not**
a substitute for capsule-centered yaw.

## Required mechanical controls not implemented

- Real original SM57, MD 421 and e906 clips and thread validation.
- Three-axis manual adjustment with engraved reference scales and
  **independent positive locks**.
- A metal supported yaw shaft and a stiff original-clip load path,
  with bearing rating, preload and resonant vibration review.
- Connector body, cable boot and dynamic service-loop clearance for
  all three microphones across yaw and XY/Z travel.
- Physical grille clearance, stops, Y anti-drop and safe power-off.

The script has no USB/firmware output. A synthetic fully populated
fixture in the tests demonstrates the *equations only* and must not be
copied as a physical measurement.

**No physical robot should be assembled using this formula as proof of
fit.** Issue [#22](https://github.com/matthiasklauser/OpenMicBot/issues/22)
remains open until actual holder CAD, measured originals, load path and
physical yaw sweep are validated.
