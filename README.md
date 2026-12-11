<p align="center"><img src="assets/brand/github-banner.svg" alt="OpenMicBot — open-source robotic microphone positioning" width="100%"></p>

# OpenMicBot

**Open-source robotic microphone positioning** · Reuse-first, four-axis experimental design · Offline studio tools

[Development tasks: GitHub Issues](https://github.com/matthiasklauser/OpenMicBot/issues) · [Issue-first workflow](PROJECT_WORKFLOW.md)

[Start here: all offline design tools](software/index.html) · [Parametric Rig Studio](software/parametric_studio.html) · [Brand guidelines](assets/brand/BRAND_GUIDELINES.md) · [Design assets](assets/brand) · [UX review](software/UX_REVIEW.md)


Open-source four-axis microphone positioner for guitar speaker cabinets, designed around recycled 3D-printer parts and an offline virtual studio.

## Brand & design system

The [OpenMicBot identity](assets/brand/BRAND_GUIDELINES.md) is maintained
as editable SVG files: [horizontal logo](assets/brand/logo-primary.svg),
[standalone mark](assets/brand/logo-symbol.svg),
[favicon](assets/brand/favicon.svg), [GitHub header](assets/brand/github-banner.svg),
plus [colors and type tokens](assets/brand/tokens.json).
All offline UI pages load [shared brand CSS](software/brand.css), without
remote font or image dependencies.

## Work planning and progress

**GitHub Issues is the single active OpenMicBot task list.** All new design,
mechanics, software, UX, documentation and safety work must have an Issue
with priority, acceptance criteria and dependencies. See
[open Issues](https://github.com/matthiasklauser/OpenMicBot/issues) and
[issue-first rules](PROJECT_WORKFLOW.md). A separate GitHub Projects board
and the earlier onboarding inventory are not used for ongoing planning.

## Project status

**Early mechanical concept / simulation only.** No production-ready CAD, firmware, or validated physical robot exists yet. The initial prototype targets a single microphone, a vertically oriented 2×12 cabinet, and the original Creality CR-10 Mini control box. Hardware commands are disabled in the preview.

### Supported reference microphones
- Shure SM57
- Sennheiser MD 421 II
- Sennheiser e906

The design will use original microphone holders, a manually adjustable capsule-centered pivot, a motorized rotation stage, and explicit XLR connector and cable-clearance allowances. Current capsule positions, holders and cable envelopes are **approximate proxies**, not verified CAD data.

## Historical development: v0.2.5 concept previews

Earlier work introduced experimental **non-production** mechanical concepts:
OpenSCAD pivot and distance-stage sources, a JSON-driven Fusion 360
reference-assembly generator, internal collision checks (including an
identified e906/rail interference), and an offline visual Pivot Lab.

Open `software/pivot_lab.html` locally for a **review-only** illustrated
pivot with microphone, angled/straight XLR and tentative e906 holder-height
controls. It does not control hardware, import native CAD solids or certify
clearance. See `hardware/fusion360/README.md` before using the Fusion script.

## v0.3 development: integrated XYZA mechanical concept

The new **offline four-axis reference view** is in
[`software/xyza_studio.html`](software/xyza_studio.html).
It shows both stacked 12-inch speakers, the conceptual XY gantry,
Z distance stage and yaw microphone, with multiple views, pose sliders,
sampled enclosure-boundary warnings and JSON preset export. No hardware
or motor control is implemented.

The **unified world coordinates** are X horizontal, Y vertical up,
Z away from speaker grille and A yaw about Y.
The parametric, not-manufacturing-ready 3D portal model is
[`hardware/cad/xyza_portal_layout.scad`](hardware/cad/xyza_portal_layout.scad).
A Fusion 360 API script for a reference assembly (not tested in Fusion) is
[`hardware/fusion360/OpenMicBotXYZAConcept.py`](hardware/fusion360/OpenMicBotXYZAConcept.py).

All enclosure, microphone and clip geometry is provisional. The full
engineering gates are in [XYZA integration notes](hardware/cad/XYZA_INTEGRATION.md).
**No claim of validated travel limits or collision-free physical movement.**

## v0.4 mechanical interfaces — concept review

The four-axis mechanical geometry audit now checks **portal, Z-stage and yaw-cassette reference envelopes**, in addition to microphone and XLR exterior bounds. The latest offline XYZA view uses `software/interface_audit.js` alongside `software/mechanical_layout.js`, and the matching Python tool is `scripts/interface_audit.py`.

One concrete conflict is known: the 75 mm-deep yaw cassette, when centered on the uncalibrated capsule pivot at Z=30 mm, would extend *through the speaker grille plane*. The reference geometry is intentionally flagged rather than silently altered. The mount requires redesign or measured offsets.

See [v0.4 interface and clearance notes](hardware/cad/INTERFACE_AUDIT_V04.md) and [measurement worksheet](hardware/measurement_template_v04.csv). The new [global-axis bracket preview](hardware/cad/world_interface_preview.scad) is not structurally engineered.

## v0.5 coaxial pivot packaging — engineering investigation

The earlier 75 mm pivot cassette could penetrate the grille plane at a
nominal 30 mm capsule distance. The new
[`pivot feasibility study`](hardware/cad/COAXIAL_PIVOT_STUDY.md)
evaluates **coaxial yaw** with smaller bearing/pulley reference envelopes
and the supporting bearing moved vertically below the capsule.

**Critical kinematic finding:** shifting the physical yaw shaft behind the
capsule in Z would cause the capsule to move in a circle. To retain simple
capsule-centered rotation, the shaft line must remain at the capsule's X/Z
coordinates. Motor and support pieces can move, but the yaw axis cannot.

Open [`software/pivot_feasibility.html`](software/pivot_feasibility.html) locally to compare bearing and pulley packaging visually (illustrative side view only). Run `python3 scripts/pivot_feasibility.py` for illustrative clearance
warnings and compare the `legacy`, `slim2` and `slim3` proposals in
[`coaxial_yaw_options.scad`](hardware/cad/coaxial_yaw_options.scad).
The slim 2:1 alternative is **not a parts recommendation**, print-ready
design or collision certification. The e906 downward XLR still threatens
support clearance. All physical measurements and load paths remain open.

## v0.6 pre-measurement screening

The new [engineering screening guide](hardware/cad/ENGINEERING_SCREENING_V06.md)
describes two offline design-analysis tools. The
[`feasibility_matrix.py`](scripts/feasibility_matrix.py) study compares
18 combinations of pivot candidate, microphone and XLR type at 54 sampled
positions each (**972 proxy checks**), outputting first-warning examples
and unresolved clashes. The [`shaft_bending.py`](scripts/shaft_bending.py)
script estimates the sensitivity of an idealized solid shaft to transverse
tip loads and cantilever length.

**These do not replace measurements or strength analysis.** Every result is
marked unvalidated and may both overestimate or miss real interference.
GitHub Actions attaches review-only JSON artifacts after tests.

## v0.7 — Configurable rig sizes and speaker layouts

**Open [Parametric Rig Studio](software/parametric_studio.html)** locally to
choose or edit example 1×12, vertical/horizontal 2×12, or 4×12 setups, or
create an **arbitrary 1–16-speaker layout**. Set enclosure width, height,
depth, speaker centers, profiles, moving-stage envelopes and candidate
X/Y/Z/A ranges. The preview updates without a 3D-printer connection.

Dimensions and speaker positions are **not fixed by the software**. The
studio flags coarse enclosure, microphone and XLR proxy boundary conflicts;
it never silently changes controller movement limits. Calculated ranges
are *suggestions only*, not measured hardware travel.

Use [profile schema examples](config/rig_profiles_v1.json), the
[standalone CAD generator](scripts/export_rig_scad.py) and the
[English guide](hardware/cad/PARAMETRIC_RIG_PROFILES.md) to create reference
OpenSCAD models from exported JSON without measured hardware.
This does not make the models structurally validated or print-ready.

## Offline motion state emulator (issue #29)

[Open the motion emulator](software/motion_emulator.html) to exercise
virtual-only XYZA homing, rate/overtravel limits, manual clock,
watchdog, stop and fault recovery. No motor or physical machine
connection exists. See [state machine contract](software/MOTION_EMULATOR.md).

## Unified v0.9 geometry kernel (Issue #23, in progress)

The [unified scene contract](config/geometry_contract_v09.json) and
[design notes](hardware/cad/UNIFIED_GEOMETRY_V09.md) now support
profile-specific cabinet dimensions, speakers, portal, stage and
SM57/MD421/e906 plus XLR reference envelopes in **both Python and
JavaScript**. Parametric Rig Studio uses these same scene warnings
and has editable X/Y/Z capsule alignment assumptions and a versioned
scene JSON import/export. Legacy tools are not all migrated yet.

## Named offline design profiles (issue #25)

Parametric Rig Studio now saves and restores **multiple named cabinet/mic
scenes** in browser-local storage (where available), with explicit prompts
before overwriting, loading over unsaved work or deleting. Portable
JSON import/export remains the recommended backup. See
[offline scene management notes](software/SCENE_MANAGER_V09.md).

## Release evidence — source code versus physical machine

The [release-readiness checklist](hardware/RELEASE_READINESS.md) and
[read-only physical gate audit](scripts/release_gate.py) distinguish green
software CI from measured hardware readiness. All 14 physical gates begin
as unknown, and the audit **never grants motor authorization**.
This is tracked under [Issue #33](https://github.com/matthiasklauser/OpenMicBot/issues/33).

## Shared XYZA geometry viewer

The [XYZA Scene Viewer](software/xyza_studio.html) now uses the same v0.9
geometry kernel, microphone/XLR contract and scene schema as
[Parametric Rig Studio](software/parametric_studio.html). This replaces its
historic independently coded v0.3/v0.4 geometry warnings, while retaining
all simulation-only physical safety caveats. Different speaker layouts,
manual capsule offsets and v0.9 scene import/export are now supported.

## Canonical scene-to-CAD reference exporter

The [v0.9 scene exporter](scripts/export_scene_scad_v09.py) now creates
[OpenSCAD concept geometry](hardware/cad/CANONICAL_SCENE_EXPORT_V09.md)
from the same canonical Python bounding-box report used by the unified
XYZA/speaker/mic/XLR warning model. A custom unverified v0.9 scene exported
from Studio can be viewed using the **same component AABB bounds**.
This is not a native Fusion 360 assembly, physical clip/cable model
or source of print-ready parts.

## Reference GLB 3D scene exports

The new [canonical GLB exporter](scripts/export_scene_glb_v09.py) generates
self-contained glTF 2.0 3D proxy scenes from the same unverified XYZA
geometry report used by Studio and OpenSCAD. This supports any custom
v0.9 cabinet scene, speaker positions, SM57/MD421/e906 and XLR variants.
See [GLB export guidance](hardware/cad/CANONICAL_GLB_EXPORT_V09.md).
This is a viewable 3D reference mesh, **not** verified physical CAD or
a complete continuous collision model.

## Try the offline preview

Open [`software/studio.html`](software/studio.html) in a browser with [`software/geometry.js`](software/geometry.js) in the same folder. It works offline and does not connect to a real machine.

The preview includes configurable enclosure dimensions, X/Y/Z/A poses, three microphone proxies, connector options, cable allowances, enclosure warnings, a sampled move check and JSON preset export. **A clear preview does not authorize hardware motion.**

## Tests

With Node.js installed, run `node tests/geometry.test.js`. These are reference-geometry tests only, not hardware safety tests.

## Documentation

- [Manual](manual/Manual.md)
- [Mechanical design](hardware/Design.md)
- [Pivot concept](hardware/Pivot_Design.md)
- [Roadmap](ROADMAP.md)

## License

**Not selected yet.** Public access does not automatically grant an open-source license. Code and hardware licensing will be chosen before a formal public release.

## Safety

Do not connect the simulation to motors, repurpose heater outputs, or flash a CR-10 controller using these files. Physical motion requires board identification, homing, mechanical endstops, emergency-stop planning, anti-drop measures, cable-clearance verification, and testing.

The [calibration template](config/calibration_template_v06.json) explicitly
keeps the original holders, capsules, XLR and enclosure dimensions **unknown**.
Run `python3 scripts/calibration_validate.py` to identify missing inputs;
this never enables machine motion.

You can also run the [feasibility matrix](scripts/feasibility_matrix.py)
with `--preset horizontal_2x12` or `--input openmicbot-custom-rig.json`.
It samples poses derived from the chosen enclosure, target-speaker centers
and candidate axis travel, while retaining the previous uncalibrated
microphone and pivot bounding boxes.
