# Changelog

## Unreleased — v0.9 source/physical release gating (Issue #33, partial)
- Added explicit unknown physical release gate template, nonauthorizing evidence audit with tests and CI report artifact.
- Added compatibility matrix and release acceptance checklist separating software CI from physical machine verification.
- Actual machine qualification and public signed-release procedure remain pending.


## Unreleased — v0.9 named offline scenes (Issue #25)
- Added local named scene save, duplicate, rename, load and confirmed deletion; scene version/units and unverified hardware-disabled flags are retained.
- Added defensive storage fallback and exported JSON backups; no network or firmware connection.
- New deterministic scene manager tests and browser UX checks.


## Unreleased — v0.9 geometry kernel (Issue #23, partial)
- Added canonical scene v0.9 profile, unified body/connector/portal bounds and warning taxonomy to JS and Python.
- Migrated Parametric Rig Studio warning and swept sampling to the new kernel; added editable manual capsule offsets, zero-assumption migration warning and versioned scene JSON.
- Retained legacy import compatibility and updated parametric OpenSCAD exporter to accept scenes.
- Added cross-runtime precision parity and near-boundary checks; historical studio/production CAD integration remain unfinished.



## Unreleased — v0.9.0-dev
- Added deterministic offline XYZA controller state-machine emulator and branded test UI; covers virtual homing, limits, rate, heartbeat/watchdog, stop and fault recovery without any hardware interfaces (Issue #29).
- Added emulator regression tests and offline Chrome page loading smoke.


## Unreleased — v0.8.0-dev · Brand and UX integration
- Adopted complete editable OpenMicBot brand identity (dark and light wordmarks, symbol, monochrome mark, GitHub banner, SVG favicon, design tokens and brand guide).
- Shared offline UI stylesheet, logo header and favicon adopted across every existing browser tool.
- Added a branded offline landing page linking all design studios, updated README hero and linked design assets.
- Added automated SVG/XML/contrast and cross-page asset-link tests; no new motor features.
- Browser, screen-reader and macOS Catalina manual testing still require device verification.


## Unreleased — v0.7.0-dev
- Added independent cabinet/portal parameters and 1–16 arbitrary speaker centers, plus 1×12/vertical-2×12/horizontal-2×12/4×12 example profiles.
- Added fully offline editable Parametric Rig Studio with configurable structure/travel, size-adapted mic/XLR exterior warnings, profile import/export and optional suggested ranges.
- Added standalone OpenSCAD rig generation from example or exported custom JSON, with variant compilation and regression checks.
- All dimensions remain unmeasured; no machine motion or fabrication approved.


## Unreleased — v0.6.0-dev
- Added deterministic 18-scenario by 54-pose feasibility matrix for three pivot concepts, three microphones and two XLR proxy choices.
- Added simple shaft-bending sensitivity estimator, load/diameter scaling tests, and explicit assumption ledger.
- GitHub Actions now checks and publishes review-only JSON reports as workflow artifacts.
- No manufactured or electrically controlled hardware, material certification or safe-motion approval.
- Added explicit unmeasured original-holder and XLR calibration JSON template,
  completeness diagnostics and no-motion-authorization regression tests.



## Unreleased — v0.5.0-dev
- Added comparative coaxial Y-axis yaw support feasibility study.
- Flagged a crucial kinematic invariant: moving the shaft axis rearward cannot preserve capsule-centered yaw using a simple single revolute joint.
- Added illustrative 2:1 and 3:1 pulley diameter comparisons, Python clash report, reference OpenSCAD views and regression tests.
- Kept e906 downward XLR/support contact as a documented blocker; no load-rated part or hardware control.


## Unreleased — v0.4.0-dev
- Added explicit XYZA datum-chain and pivot-only local-to-world axis transform contract.
- Added world-axis conceptual support bracket and bearing-cassette assembly scene.
- Added enclosure warnings for portal, Z-stage and yaw-cassette reference boxes in Python and offline XYZA Studio.
- Added regression checks including Python/JavaScript warning parity samples.
- Identified cassette/grille overlap at nominal Z=30 mm; unresolved structural redesign.
- Added actual measurement worksheet; no physical, production or safety validation.


## Unreleased — v0.3.0-dev
- Added unified XYZA coordinate schema and 2×12 front gantry reference envelope.
- Added standalone four-view XYZA Studio with axis sliders and provisional wall warnings.
- Added Python and Node reference boundary tests and 121-step motion sampling.
- Added Fusion API XYZA component generator (untested in Fusion) and English engineering notes.
- No functional motor firmware, original mic clips, or certified kinematic clearances.


## Unreleased — v0.2.5 development branch
- Rebuildable Autodesk Fusion 360 API **concept** generator with separate component proxies and a shared JSON parameter file (Fusion execution not yet verified).
- First compact perpendicular Z-distance-stage OpenSCAD envelope with side-mounted NEMA17 and reused-rod/lead-screw candidates.
- Exact 2D oriented-box intersection sampler for microphone/XLR versus fixed cassette, pulleys and motor (sampled yaw positions).
- **Known interference:** nominal e906 downward XLR proxy intersects the pivot cassette at some positions. Not solved; do not omit cable from real design.
- Additional Python regression tests and GitHub Actions CAD renders.
- Added offline `software/pivot_lab.html` for illustrative e906/SM57/MD 421 XLR and height-lift comparisons, with static file tests.
- Older v0.2.1–0.2.4 development: bearing cassette, split hub, GT2 belt estimator, load-case estimator, axial-stack checker and nonphysical cable curve preview.
- No native production CAD, proven shaft/hub fastener joint, real cable mechanics, firmware or physical prototype.

## 0.1.0
Initial offline preview, diagnostic utility, configuration and foundation documentation. No production CAD or firmware.

## 0.2.0
Added parametric enclosure preview, connector and cable allowance proxies, sampled motion checks, manual capsule offset, pivot design and geometry tests. No hardware integration.
