# v0.6 — Pre-measurement engineering screening

**Scope:** static analysis of hypothetical geometry. This is not a release of manufacturing CAD or machine firmware.

Two complementary review tools were added. They do not need a CR-10 Mini, Fusion 360 installation, Python packages, internet access or connected hardware.

## 1. Reproducible candidate matrix

Run from the root of the repository:

```bash
python3 scripts/feasibility_matrix.py --out pivot-matrix.json
```

This evaluates:

- 3 conceptual pivot candidates (legacy cassette, 2:1 spindle and 3:1 spindle).
- 3 microphones (SM57, MD 421 II and e906).
- 2 XLR connector configurations (straight and angle).
- 54 sampled XYZA positions for each scenario.

That is **18 distinct candidate/microphone/connector scenarios** and **972 sampled poses**, producing warning counts and the first example pose for each warning. The sample set is an intentionally sparse cross-product of representative travel limits and nominal speaker centers, not a dense motion sweep or proof of a collision-free path.

AABB overlap tests treat every bounding box as solid, which can **over-report collisions**; absent original holders, pulley guards, moving wire and cable deformation can also **miss serious collisions**. A zero-warning scenario must never be treated as approved for fabrication or operation.

Inspect `engineering_readiness` in the resulting JSON: it is deliberately always `"BLOCKED"`.

## 2. Steel shaft bending sensitivity

```bash
python3 scripts/shaft_bending.py \
  --shaft-diameter-mm 8 --free-length-mm 90 \
  --lateral-force-n 5 --modulus-gpa 200
```

The computation assumes a single **isotropic solid circular cantilever beam** with a lateral point load at its free end:

```text
I = pi * d^4 / 64
tip_deflection = F * L^3 / (3 * E * I)
root_bending_stress = 32 * F * L / (pi * d^3)
```

It is a *sensitivity estimate*, not a predicted working deflection or strength assessment. The motor/shaft/bearing arrangement is more complex than one fixed cantilever and its reaction forces have not been derived. Actual shaft grade, load direction, free length, bearing preload, retaining method, clip mass offset, cable pull, and fatigue are all unknown.

Increasing the unsupported shaft length rapidly increases deflection (cubic scaling). Increasing diameter reduces deflection strongly (inverse fourth power). Use that knowledge to compare proposed architectures, **not** to select stock or certify a component.

## Reference materials required before any CAD release

The project remains blocked by physical measurements:

- Actual enclosure inner volume and grille plane (including acoustic treatment).
- All available 2020/2040 extrusion, linear guides and sliding blocks.
- Real bearings, shaft dimensions and end retention.
- Original SM57, MD 421 (variant-specific) and e906 clips and calibrated acoustic capsule positions.
- XLR mating connector, cable boot and actual cable minimum bending radius.
- Load mass, center of gravity, motor location and full static/dynamic loads.
- Mechanical hard stops, passive Y-axis anti-drop mechanism and hardware emergency stop.

See `hardware/measurement_template_v04.csv` for the measurement worksheet. **No print-ready bracket, actual clip adapter, cut list or firmware is authorized by this study.**

## Automation

GitHub Actions runs the unit checks and exports `pivot-feasibility-matrix.json` as a short-lived review artifact alongside CAD inspection artifacts. A successful CI run proves only that the reference calculations and files execute consistently.

## 3. Calibrated source data is still missing

`config/calibration_template_v06.json` is an explicit **unmeasured** data
ledger for SM57, the unconfirmed MD 421 generation, and e906. It includes
original-clip datums, actual XLR connector and cable dimensions, and
machine enclosure/shaft and safety infrastructure fields.

```bash
python3 scripts/calibration_validate.py
```

The validator lists unknown inputs. It deliberately **never** grants motion
permission, even if a future operator populates every field. Measurements
require real physical verification and engineering review; a JSON record is
not evidence of safe robot construction.
