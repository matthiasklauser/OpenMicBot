# Roadmap

The current development baseline is **v0.8.0-dev** on `main`.
All software/geometry development remains a conceptual preview,
**not a released, manufactured or physically validated robot**.

**Active tasks and priorities are tracked exclusively in [GitHub Issues](https://github.com/matthiasklauser/OpenMicBot/issues), according to the [Issues-first workflow](PROJECT_WORKFLOW.md). This roadmap summarizes technical directions only.**

1. **Foundation — implemented as an offline preview.** Basic configuration, manual, software geometry and read-only CR10 diagnostics.
2. **Mechanics — in progress.** OpenSCAD pivot, bearing cassette, drive and Z stage. Fusion API concept generator exists but has not run inside Fusion. Mechanical joints, real mic clips, axial supports, hard stops and manufacturable tolerance stacks are not engineered.
3. **Internal collision and cable routing — in progress.** Enclosure proxy, yaw sampling, XLR-to-cassette collision sampler. Nonphysical flexible-cable preview is experimental. Actual cable/strain-relief path and complete machine swept volume remain blockers.
4. **Virtual Studio — prototype.** Offline software exists, but CAD-derived WebGL models, verified collision meshes, real position sync and recorder integration are future work.
5. **Electronics and firmware — blocked on inventory.** CR10 Mini board revision, firmware recovery, four independent axes and endstop pins must be verified before powering or flashing.
6. **Physical build — blocked.** No cut list, validated printed parts, emergency stop, anti-drop hardware or complete BOM.
7. **Studio release — future.** Mac Catalina compatibility, repeatability, acoustic noise, Cubase workflow, documentation and safety review remain untested.

Tracked work: #1, #3, #4, #5, #6, #9 for mechanical/CAD blockers; #17 for
GitHub Project onboarding; #23 for the unified parametric geometry kernel,
plus the full plan in [open GitHub Issues](https://github.com/matthiasklauser/OpenMicBot/issues).

## Long term
Two independent microphone positioning assemblies, Raspberry Pi, MIDI/Cubase
integration, recorded IR sweeps and user-defined microphone profiles.

## v0.3 integration work (development)

Created a unified XYZA layout with a vertically stacked two-speaker cabinet,
a low-overhang portal reference, Z-axis envelope and yaw stage. Python and
JavaScript proxy geometry, four-view offline digital twin, Fusion 360 API
reference generator and OpenSCAD portal are available. These are **concepts**
with provisional dimensions and no mechanically mated assembly. Prior v0.2
component drafts have different local axis conventions and still require
proper coordinate transforms, real clip geometry and interference resolution.

## v0.4 mechanical interfaces (concept)

Implemented reference datum chain and axis transforms from pivot-only Z-up
OpenSCAD to full-machine Y-up world coordinates. Added candidate support
bracket preview, consistent Python/JavaScript external enclosure-envelope
audits and regression checks. **Important:** a nominal Z=30 pose places the
previously centered yaw-cassette proxy across the grille plane. Real
offset-support design, original clip interfaces, fastener loads, actual
measurements and Y anti-drop have NOT been resolved.

This is not a mechanical production release or permission for physical motion.

## v0.5 coaxial pivot feasibility (in progress)

Compared the old cassette with a narrower Y-axis bearing support and
alternative 20T-to-40T or 20T-to-60T pulley envelopes. This study clarifies
that simply moving the bearing **shaft axis** rearward would invalidate
capsule-centered yaw. The shaft remains coaxial; possible motor and bearing
body displacement does not establish a safe shaft load path.

The e906's downward connector still intersects the proposed lower support
in one or more proxy arrangements. Actual clip dimensions, real bearing and
pulley sizes, shafts, thrust support and belt guarding remain needed.

## v0.6 pre-measurement engineering screening

Created reproducible multi-scenario screening for SM57, MD 421 II and e906
with both connector proxy variants and three coaxial yaw concepts. Created a
simple steel shaft bending sensitivity model to identify whether unsupported
shaft length could become a major risk. Both operate offline and produce
unambiguous non-certification flags. They are **not** dimensionally
validated designs; manufacturing/physical testing remains blocked.

## v0.7 fully editable cabinet geometry (development)

Introduced independent rig profiles for any positive enclosure width,
height and depth; any 1–16 per-speaker center coordinates/diameters;
custom portal/stage sizes and user-specified candidate travel. New offline
Parametric Rig Studio can export/import profile JSON and generate reference
OpenSCAD layouts through a CLI. The existing microphone/XLR bounding checker
adapts to the selected enclosure, while old historic studies still use
their own illustrative defaults.

Real joint geometry, calibrated original clips, cable sweep, effective rail
strokes and hardware power-loss protection remain unresolved.

## v0.8 design identity and UX consistency

Implemented a shared visual identity for software, README and documentation.
Design sources are local, editable SVG plus JSON/CSS tokens and are used by
all existing HTML studios. An offline landing page connects the tools.
Automated asset and accessible-color checks run in CI. Browser-device and
screen-reader usability QA requires an actual target test environment.

## v0.9 offline motion state machine (#29)

Implemented the pure software simulation interface for XYZA move/reject,
virtual homing, watchdog, stop and fault injection. There is deliberately no
serial port, real controller interface, motor activation or physical safety
validation. Real CR-10 Mini firmware remains blocked by hardware inspection
and the independent Y-axis anti-drop/E-stop requirements.

## v0.9 shared geometry kernel (#23, partial)

Established a versioned, JSON-specified scene reference for arbitrary
cabinets, positions, proposed travel, structural proxy bounds, acoustic
capsule offsets, three microphones and XLR variants. Implemented matched
Python and JavaScript evaluators and migrated the new Parametric Studio.
Historical UIs, CAD attachment details and actual moving cable contacts
remain separate and require further migration before #23 can close.

## v0.9 release process evidence (#33, partial)

Added the release-checklist model, blocker audit and compatibility status
ledger. GitHub CI now emits a machine-readable list of outstanding physical
requirements, and it cannot produce a motor-authorization decision. Real
hardware testing, browser QA and owner-selected licensing are still needed
before a public hardware-ready release.

## v0.9 single-source CAD reference outputs

The scene-to-OpenSCAD generator now consumes the canonical Python geometry
report to draw the same axis-aligned proxies and warning annotations that
feed the Studio and Python enclosure diagnostics. It intentionally does not
model true rotated component solids, metal fasteners or flexible cable. Follow
[Issue #23](https://github.com/matthiasklauser/OpenMicBot/issues/23)
for real assembly transforms and physical collision modeling.

## v0.9 canonical 3D proxy export

The shared scene kernel can now generate meter-scale glTF 2.0 GLB models
with world-aligned volume meshes, speaker discs and capsule/yaw datum markers.
This is source material for a future offline orbitable 3D viewer, **not** a
CAD-derived, mechanically verified digital twin. See [Issue #24](https://github.com/matthiasklauser/OpenMicBot/issues/24).
