# Internal mechanism collision sampler

Run from the root of the repository:

```bash
python3 scripts/pivot_internal_interference.py --mic e906 --angle-min 0 --angle-max 0
python3 scripts/pivot_internal_interference.py --mic md421 --connector straight
python3 scripts/pivot_internal_interference.py --mic e906 --z-capsule 205
```

This checks intersection between *rectangular bounding proxies* for the
microphone, XLR and four static blocks: cassette, driven pulley, motor body
and motor pulley. It uses an exact 2D separating-axis test for rotated
rectangles combined with Z-plane overlap, sampled along yaw. Axes:
X across cabinet, Y away from grille, Z vertical.

## Known issue: e906 XLR clashes with cassette

With the **illustrative current positioning**, the e906 body hangs vertically,
and its XLR is projected downwards. At the nominal capsule height, the
downward connector proxy enters the static cassette envelope at 0 degrees.
This is a REAL **design-warning in our simplified CAD**, not evidence that
the actual Sennheiser original holder is incompatible.

There are possible mechanical approaches, all unverified:

- Relocate the entire pivot mechanism beneath or behind the connector path.
- Use an offset support arm and place the pivot datum near the capsule.
- Increase z separation while ensuring the capsule stays at the desired
  grille point (requires relocating the support and rechecking moment arms).
- Reposition the original e906 clip if the manufacturer's mount permits.

Do **not** solve by simply removing the XLR from the model. The real cable
must still fit and avoid the stage throughout travel.

## Crucial limitations

- Bounding-box motor and pulley checks are conservatively approximate.
- Does NOT include mic original clip geometry, cable dynamics or any rails.
- No physical enclosure dimensions are verified.
- A zero-warning report is not hardware motion approval or a certified
  collision-free assembly.

See issue #4 for the complete production Fusion assembly.

## Added check: rotating manual rail and angled e906 XLR

The sampler now also checks the 180 × 42 mm **rotating manual rail** at
Z=109–117 mm. At the unmodified e906 height its body itself intersects this
rail; a cable-envelope check alone would miss this.

A proposed reference case with an **angled XLR and a 70 mm extra vertical
clip lift** can eliminate that simplified rail/cassette overlap at nominal
yaw. The corresponding straight XLR proxy still passes through the rail.
This is a **design hypothesis only**: original holder mounting, bending moment,
clip height adjuster and actual connector access remain unresolved. Run:

```bash
python3 scripts/pivot_internal_interference.py --mic e906 --connector angle --height-lift 70
python3 scripts/pivot_internal_interference.py --mic e906 --connector straight --height-lift 70
```

A physical prototype must recheck the full yaw range and all other axes,
and must verify a real 70 mm clip spacer can support the loads without
interference or instability. **Do not substitute a printed spacer without
engineering it.**
