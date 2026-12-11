# Fusion 360 concept generator — v0.2.5

The project now includes an Autodesk Fusion 360 API script,
[`OpenMicBotConcept.py`](OpenMicBotConcept.py), and a
[`concept_parameters.json`](concept_parameters.json) configuration.

This is a **rebuildable reference model**, not a production-ready parametric
native Fusion assembly. The script creates separate named components with
simple sketches and extrusion features, so it is easier to inspect and
extend than a single imported STL. The dimensions are controlled by the
JSON file **at regeneration time**, rather than being fully constrained,
associative dimensions within Fusion.

The script has been written against the documented Fusion Python API
(`adsk.core`, `adsk.fusion`) but **has not been run inside Fusion 360**.
The GitHub CI checks Python syntax and config consistency, not API execution.
It has not been tested on macOS Catalina; current Fusion compatibility
must be checked separately.

## Run inside Fusion 360

1. Download or clone the full repository.
2. Open Fusion 360 and use **Utilities → Scripts and Add-Ins → Scripts**.
3. Add a script whose main Python source is
   `hardware/fusion360/OpenMicBotConcept.py` and ensure
   `concept_parameters.json` is next to it.
4. Run the script. It attempts to create a **new unsaved design**.
5. Inspect the separate components in the Browser. Save the document under
   an appropriate new filename if you want to keep it.

**Do not run this in the normal Python interpreter**; Autodesk's embedded
`adsk` API is not available there. Do not use the generated components
as print-ready part models.

## What is actually modeled

A **solid exterior proxy** for the bearing cassette, steel shaft envelope,
GT2 pulley cylinders, clamp hub exterior, rotor plate, unslotted manual
rail, unslotted original-holder carriage, NEMA17 motor envelope, and three
nominal microphone body boxes.

There are **no** bearing seats, threaded holes, slot cuts, joints, original
mic clips, real angled XLR geometry or cable geometries. Some proxies
intentionally overlap and the three reference microphones display together
for comparison. The script contains no kinematic or safety verification.

## Next CAD integration gates

- Validate the script inside a supported version of Fusion 360.
- Replace proxies with verified bearing/shaft, fasteners and real joint
  geometry. Add split clamp and GT2 pulley details.
- Establish assembly datums and correct motion joints for X, Y, Z and yaw.
- Add native STEP manufacturer parts, original holders, and verified cable
  routing volumes.
- Prove clearance across full machine travel and manually test interference
  before authorizing powered movement.

Manufacturer and connector references: see
`../cad/MICROPHONE_REFERENCES.md`. Full requirements: see issue #4.

## e906 reference lift

The e906 box is positioned at an illustrative 70 mm higher clip offset than
the earlier uncorrected 3D preview, to explore room for a right-angle XLR.
This is a clearance hypothesis, not a measured Sennheiser original-holder
geometry. Its supporting clip bracket is not modeled or load-verified.

## v0.3 full-machine concept generator

`OpenMicBotXYZAConcept.py` loads
`../../config/mechanical_layout_v03.json` and creates a new, unsaved,
editable multi-component Fusion design with upright portal, X bridge,
Z-stage envelope, yaw cassette envelope and one selected microphone.
Unlike the earlier pivot-only study it uses X horizontal, Y up, Z away
from the grille. Its sketches and extrusions are editable but **no
reliable joints, fasteners, thread fits or verified enclosure clearances
are modeled**. Script execution inside Fusion remains untested.

Open via Fusion 360 Scripts and Add-Ins; keep the repository folder layout
intact so its relative JSON configuration path resolves.
