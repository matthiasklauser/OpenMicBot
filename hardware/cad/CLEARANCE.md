# Pivot XLR and enclosure clearance study

Run the offline Python sampler from the repository root:

```bash
python3 scripts/check_pivot_envelope.py --microphone md421 --connector straight
python3 scripts/check_pivot_envelope.py --microphone md421 --connector angle
python3 scripts/check_pivot_envelope.py --microphone e906 --connector straight \
  --pivot-height-mm 175 --cabinet-height-mm 720
python3 -m unittest discover -s tests -p 'test_*.py'
```

All defaults, including the 460 × 720 × 300 mm enclosure and 35 mm pivot
distance, are **examples**, not actual dimensions of the user's isolation box.
You can set cabinet dimensions, pivot center, manual slide, yaw range and
clearance margin with flags. The output is JSON so the digital twin can later
import and display the study.

Coordinate definitions: X is horizontal across the cabinet; depth is positive
away from the grille; vertical height is positive downward. Yaw rotates about
the vertical axis. The MD 421 and SM57 point towards the grille and their XLR
connectors project behind. The e906 stands vertically and its XLR exits
downward. Straight and angled XLR geometry is a deliberately conservative
rectangular **placeholder**, not a Neutrik CAD import.

The check samples the eight corners of each bounding box at 121 angles, with
simple enclosure boundary tests. It cannot catch collisions with the
microphone clip, bearing housing, rail, cabinet grille geometry or flexible
cable. It assumes the microphone capsule lies on the nominal pivot at slide
zero; real capsule locations are unknown.

**Never authorize machine movement using a passing result from this tool.**
