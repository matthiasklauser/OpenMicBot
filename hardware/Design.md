# Mechanical design requirements
M01 frame: reuse 2020/2040 extrusions, fit entirely within front envelope.
M02 vertical gantry: reuse lead screw and guides; verify racking and passive fall protection.
M03 horizontal carriage: candidate 400 mm MGN rail, GT2 drive; verify rail type and blocks.
M04 distance stage: compact perpendicular slide, motor alongside travel.
M05 capsule pivot: vertical yaw axis, supported bearings, candidate 3:1 GT2 reduction; manual longitudinal, lateral and height adjustment, locking knobs, original microphone clips with 3/8-16 and 5/8-27 adapters. Design load target 1 kg, not validated.
M06 cable management: straight and right-angle female XLR, service loop, strain relief, separate motor and audio routing. Include connector insertion/removal and cable bend radius in clearance checks.

Logical X horizontal, Y vertical, Z distance away from grille, A yaw. Proposed board mapping X/Z/Y/E respectively; not verified. All four axes require safe reference and limits. Never assume extruder firmware is a valid rotary axis.

## CAD inputs still required
Cabinet width/height, speaker centers, grille-to-wall depth, rail model, extrusion inventory, holder geometry and capsule centers. Manufacturer nominal microphone dimensions are provisional transcriptions; verify against current drawings before CAD release. Reference connectors: Neutrik NC3FXX and NC3FRX; STEP files not yet imported. No cut list or production CAD in this release.
