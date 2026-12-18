# OpenMicBot — Foundation manual
## 1. Scope
This release is an offline preview and information-only diagnostic utility. It cannot move a robot. Do not flash firmware or cut profiles yet.
## 2. Inventory
Record CR10 Mini board revision, firmware, supply label, motor connectors, endstops, extrusion lengths, MGN rail width and block count. Photograph accessible labels with power disconnected. Do not open the PSU.
## 3. Software setup
Follow README.md. Python 3 and a compatible browser are required. Catalina compatibility has not been tested. Open studio.html directly; no server or internet is needed.
## 4. USB diagnostics
Keep printer idle, clear the motion area and close other serial applications. List ports, connect to the selected port and save terminal output. Queries M115, M503, M119, M114 and M105 request firmware, settings, endstops, position and temperatures. No movement, heating, EEPROM writes or flashing are requested. Serial opening can reset the board. Stop if unexpected behavior occurs. M503 is not a firmware backup.
## 5. Geometry preview
Choose microphone, speaker, connector and axis values. The front and top projections show approximate body and cable envelopes. Dimensions and capsule offsets are not calibrated. No collision clearance is certified.
## 6. Microphone installation (planned)
Use original holder, align capsule center with vertical pivot manually, lock adjustment and record scale values. SM57 and MD421 are end-address; e906 is side-address and mounted vertically with connector below. Check holder retention, connector access and cable slack throughout motion. Provide secondary retention where appropriate.
## 7. Safety gates before powered prototype
Verify board and recovery procedure, motor current, endstop polarity, fourth-axis reference, physical emergency stop, passive vertical fall protection, hard and soft limits, full swept envelope and cable routing. Keep hands clear. Do not rely on browser collision checks as a safety system. Test audio noise with motors enabled and disabled.
## 8. Troubleshooting
No serial port: check data-capable USB cable and compatible driver. No reply: check baud and close competing serial software. Do not install untrusted drivers. Preview not rendering: try a compatible browser. No physical motion is expected in this release.
## 9. Future manual chapters
Disassembly, CAD, print settings, assembly, wiring, firmware recovery, calibration, presets, maintenance and Cubase workflow will be added when verified.

## Offline mechanical preview (v0.2)
Set enclosure width, height, depth and speaker spacing. Choose microphone and XLR type. Adjust the manual capsule offset to visualize alignment error. The preview uses rectangular proxies and estimated connector/holder geometry. Warnings cover enclosure boundaries only, not internal mechanism or flexible cable collisions. Mark a start and check a sampled move with identical setup. Never use a clear result as permission to move physical hardware. Export presets for later use.

## 10. Parametric pivot and bearing cassette (development preview)

The project includes editable OpenSCAD sources:

- `hardware/cad/openmicbot_universal_pivot.scad` — bearing plate, rotor,
  slotted manual-adjustment rail and original-holder carriage.
- `hardware/cad/pivot_bearing_cassette.scad` — separate two-bearing yaw
  cassette with shaft and retaining-component placeholders.

These are **concept models**. Do not mount a microphone, power a motor, or
print these parts for operational service. The actual bearing/shaft selection,
shaft-to-rotor torque connection, mic-clip retention, GT2 drive coupling and
enclosure clearance remain unresolved.

### Rendering and inspection

Install an OpenSCAD version compatible with your operating system or inspect
the CAD-generated STL artifacts attached to the GitHub Actions validation
workflow (artifacts expire after seven days). Example commands:

```bash
openscad -o /tmp/pivot-concept.stl \
  hardware/cad/openmicbot_universal_pivot.scad

openscad -o /tmp/cassette-concept.stl \
  hardware/cad/pivot_bearing_cassette.scad
```

The generated solids are review aids, not manufactured or validated parts.
The Fusion 360 native assembly is still planned.

### Reference clearance and load studies

From the repository root:

```bash
python3 scripts/check_pivot_envelope.py \
  --microphone md421 --connector straight \
  --pivot-distance-mm 35

python3 scripts/pivot_load_case.py \
  --mass-kg 1 --offset-mm 180 \
  --bearing-spacing-mm 28 --factor 3
```

These estimate enclosure boundary warnings and an idealized bearing-reaction
couple, respectively. Their inputs are examples, not measured dimensions of
this particular isolation cabinet. Neither program is a safety certification.

### Before physical assembly

Identify actual bearings, precision shaft, metal shaft collars, bearing
preload/retention, clip threads, fastener engagement and the enclosure
dimensions. Check the MD 421 original clip's retention and the e906's downward
XLR connector. Design and test a physical limit stop, cable service loop,
strain relief, anti-drop measures for vertical motion and a real emergency
stop. Only then make an approved bill of materials, print set, cut list and
full assembly procedure.

## 11. Fusion and compact Z-stage preview (v0.2.5-dev)

The new Fusion script and JSON configuration reside in `hardware/fusion360`.
See `hardware/fusion360/README.md`. This creates **editable, separate,
simplified component solids** in a new Fusion document when run inside the
Autodesk Fusion API. It has not been tested inside Fusion; the JSON is a
regeneration-time configuration, not a fully constrained native feature
parameter set.

The proposed perpendicular Z-distance axis is shown in
`hardware/cad/z_distance_stage.scad` and described in
`hardware/cad/Z_DISTANCE_STAGE.md`. It is only an envelope of reusable rods,
a center screw, a side-mounted motor and carriage. Motor-to-screw belt drive,
thrust bearings, couplings, moving bushings and printable fit tolerances
have not been engineered.

The internal collision sampler
`scripts/pivot_internal_interference.py` detects collisions between
simplified XLR/microphone boxes and the fixed pivot/motor bodies.
**The current nominal e906 downward XLR proxy conflicts with the bearing
cassette**. This must be resolved by a revised e906 mounting design and
physical clip/connector verification, not by disabling the warning.
See `hardware/cad/INTERNAL_COLLISIONS.md`.

All geometry inputs in this release are defaults for engineering discussion,
not measurements of your isolation box. Do not mount microphones, cut
extrusions or energize the proposed mechanism using these files.

## 12. Pivot Lab: offline mechanical review

Open `software/pivot_lab.html` directly in a compatible browser.
Change microphone, XLR type, yaw, manual slide, proposed e906 vertical lift,
and conceptual enclosure depth. Export the review setup as JSON.

The displayed 2D shapes and simple threshold warnings are not fed by a
common verified collision solver, so apparent clearance does not mean the
physical robot is safe. For technical sampling, see
`scripts/pivot_internal_interference.py` and the separate Python cable
preview. No motors or hardware commands are available in Pivot Lab.

**e906 caution:** a 70 mm holder lift and right-angle XLR are still only
an idea; do not make a printed spacer or buy an angle connector until the
actual original clip, physical clearance and loads have been verified.

## 13. v0.3 mechanical integration studio

Open `software/xyza_studio.html` in a compatible offline browser. Choose
microphone, XLR type, upper/lower speaker, front/top/side/isometric view and
the X/Y/Z/A pose. Mark a start pose and use **Check 121 sampled poses**.
The button checks **only rectangular microphone and connector proxies**
against the illustrative enclosure boundary, plus hypothetical travel bounds.
It does **not** check internal rails, original microphone clips, cable
bending or exact physical components. It never authorizes or commands motors.

`config/mechanical_layout_v03.json` is the authoritative reference
convention for full-machine world coordinates in this branch:
X horizontally across grille, Y vertically up, Z perpendicular away from
grille, and A yaw around Y. Older pivot-only SCAD references use local
Z-up coordinates. See `hardware/cad/XYZA_INTEGRATION.md` before combining
assemblies or adding physically mated joints.

Run `python3 scripts/mechanical_layout.py` for JSON pose warnings and
`node tests/mechanical_layout.test.js` for lightweight browser geometry
regressions. A complete, measured rig and safe-motion system do not exist.

## 14. v0.4 mechanical interface audit (development)

Open `software/xyza_studio.html` with the adjacent `mechanical_layout.js`
and `interface_audit.js`. The current warning engine checks the
mic/connector **and** portal/Z-stage/yaw-cassette reference boxes against
the conceptual enclosure. It still cannot detect mechanical self-contact,
original clips, flexible XLR cable contact, or unknown grille and cone
geometry. Neither the 121-pose sampler nor an empty warning list
authorizes physical motion.

Run `python3 scripts/interface_audit.py --mic SM57 --z 30` to see the
current grille-plane risk for the **75 mm-depth cassette centered at the
nominal yaw pivot**. This is a real contradiction of the *current concept
geometry*, not a measurement of the actual rig. The yaw cassette may
need a mechanically engineered offset support or a different location.

Open `hardware/cad/world_interface_preview.scad` to inspect the proposed
local Z-up → global Y-up coordinate conversion, with a not-yet-engineered
right-angle mounting bracket. Do not 3D-print and use this bracket as a
load-bearing component.

For future fabrication, record the real dimensions of the isolation
cabinet, extrusion, guide rods, 3D-printer parts, original microphone
clips and XLR connectors using
`hardware/measurement_template_v04.csv`. No CR10 Mini tests are
possible yet; none are claimed in this release.

## 15. Coaxial yaw packaging study (v0.5-dev)

The project now compares the previously centered bearing cassette with
hypothetical narrow bearing/pulley envelopes. Use
`python3 scripts/pivot_feasibility.py` for advisory warnings and open
`hardware/cad/coaxial_yaw_options.scad` in OpenSCAD for visual comparison.

For **ordinary one-axis yaw**, the rotation shaft must share the capsule's
X/Z position. Offsetting the shaft toward the rear wall is NOT equivalent
to offsetting the motor or bearing body. The latter can sometimes be done
while retaining a coaxial shaft; the former causes the capsule to describe
a circular arc and would violate the capsule-centered pivot requirement.

Smaller support and pulley envelopes can reduce grille interference in a
geometric proxy, but are not evidence of acceptable rigidity, service life,
original clip compatibility or cable motion. The e906 with its original
clip and downward XLR remains an unresolved mounting risk.

Do not turn this study into a cutting list, printed bracket or purchase
list without physical measurements and engineering validation.

## 16. Design screening without the CR10 Mini (v0.6-dev)

Run `python3 scripts/feasibility_matrix.py --out pivot-matrix.json`
to compare unmeasured pivot, microphone and XLR bounding-box scenarios at
972 reference poses. Warning frequencies identify areas to measure and
redesign; they do not prove that the real machine is collision-free.

Run `python3 scripts/shaft_bending.py` to investigate an idealized
cantilever shaft under a transverse load. The formula is a simple
beam-theory sensitivity model, **not** an estimate of working microphone
deflection, bearing life or material strength. Actual load distribution,
shaft length, clip center of mass, bearing and shaft support must be
verified before selecting components.

See `hardware/cad/ENGINEERING_SCREENING_V06.md` for assumptions,
commands and open design gates.

## 17. Future microphone original-holder calibration data

The project includes `config/calibration_template_v06.json` to record
mic-specific original-clip, capsule and connected XLR dimensions, plus
cabinet and safety hardware when access is restored. All values are initially
unknown and remain `null`. Identify the actual MD 421 generation and clip
before recording any measurements.

Run `python3 scripts/calibration_validate.py` to list missing evidence.
The validator only checks field completeness, never physical accuracy,
mechanical integrity or approval for motion. No hardware testing has
occurred in this release.

## 18. Configurable rig and speaker profiles (v0.7-dev)

Open `software/parametric_studio.html` with its neighboring scripts.
Select an example 1×12, vertical 2×12, horizontal 2×12 or 4×12, then
edit internal enclosure measurements, individual speaker X/Y coordinates
and diameter, extrusions, stage envelopes and four-axis candidate ranges.
Add or remove speakers (1–16) without changing code.

The Studio displays a reference enclosure/gantry and supports separate
pose and target-speaker controls. It uses simplified microphone/XLR
proxy boundary checks from the earlier mechanical geometry library, adapted
to the selected enclosure and travel. Warning checks do NOT model original
clip shape, moving cables, actual motor/guide clearance or safe travel.

Use **Calculate suggested bounds** to view conservative geometry-based
ranges; these are never applied automatically and are NOT motor or firmware
limits. Export the profile as JSON and re-import it later.

To produce an OpenSCAD reference from a browser-exported profile:
```bash
python3 scripts/export_rig_scad.py \
  --input openmicbot-custom-rig.json \
  --out /tmp/your-rig.scad
```

This supports different cabinet sizes without any real measurements now,
but no example profile is a verified design. Consult
`hardware/cad/PARAMETRIC_RIG_PROFILES.md` before using the output.

## 19. Run multi-microphone studies with custom dimensions

A profile exported from Parametric Rig Studio can also be supplied to the
Python feasibility analysis:

```bash
python3 scripts/feasibility_matrix.py --input openmicbot-custom-rig.json \\
  --out /tmp/openmicbot-custom-study.json
```

This adapts enclosure dimensions, speaker center coordinates and proposed
axis ranges. All original microphone/connector bounding proxies remain
illustrative. No verified cable, mechanical joint or hardware limits are
inferred from a custom rig file.

## 20. OpenMicBot identity and offline tool launcher

Open `software/index.html` to navigate between the project's design tools.
All five existing browser previews now load the same `software/brand.css`,
OpenMicBot wordmark and SVG favicon without accessing the network. The logo
and color specifications are in `assets/brand/BRAND_GUIDELINES.md`, with
editable source vectors in `assets/brand`.

The teal targeting reticle is branding, not a sensor readout, actual verified
capsule center or safe-motion indicator. No design-system change enables
hardware movement. Mac Catalina/Safari manual validation remains pending.

## 21. v0.9 unified scene and capsule alignment reference

Parametric Rig Studio now uses a shared Python/JavaScript concept geometry
contract for cabinet, stage and mic/XLR outer boxes. Under **Advanced
geometry**, edit the X, Y and Z manual capsule alignment assumption.
Any nonzero radial X/Z offset warns that yaw would trace a circular arc
rather than rotating at the capsule center. The software does not measure
the true acoustic capsule center.

Export an `openmicbot.scene.v0.9` JSON scene (unverified, hardware disabled)
and import it later; historical v0.7 profile files are migrated with a
clear notice that capsule offsets were assumed zero. `scripts/geometry_v09.py`
evaluates example layouts in Python. `scripts/export_rig_scad.py` accepts
both new scenes and older profile exports.

This is not a continuous full-part collision model or physical safe-motion
approval. See `hardware/cad/UNIFIED_GEOMETRY_V09.md`.

## 22. Multiple locally saved scenes in Parametric Studio

Use **Save or reuse a design → Named local profiles** to save an editable
v0.9 scene by name, reopen, duplicate, rename or delete it. Confirmations
are required before overwriting an existing named scene, replacing the
current unsaved editor contents, or deleting a saved design. Storage is
browser-specific and may be disabled for local files in some browsers;
use **Export JSON profile** as a portable backup.

This never saves machine firmware configuration, enables motors, verifies
original microphone clips or authorizes physical movement. For details,
see `software/SCENE_MANAGER_V09.md`.

## 23. Release evidence is not permission for hardware motion

Open `hardware/RELEASE_READINESS.md` for two independent evidence tracks:
software source validation versus actual physical rig validation. The
`scripts/release_gate.py` report lists all currently unknown hardware
release requirements and **always** returns powered-motion and
manufacturing approval as false. No source-only CI result can certify
passive fall protection, original mic holders or emergency-stop behavior.


## Studio sessions and Cubase

Use **Studio mode** to keep aiming, distance and save controls in view.
**Previous position** recalls the previous preview, including its equipment.
History stores up to 20 recent edits in this browser. Star a saved position
to pin it in the microphone view. **Lock position** prevents preview changes
during a take. The lock only applies to this tab and cannot immobilize hardware.

### Keep a take with the microphone position

1. Save a position and expand **Project, song and audio**. Use the same project,
   song and track names you use in Cubase. Give the position a distinct take name.
2. Select a short audio file (up to 25 MB) to hear a reference. Use a format
   your browser can play. No recording starts and no file is uploaded.
3. To keep the clip after reloading, opt into a local copy. Otherwise the file
   stays available only in the current page. Always retain your original files.
4. In **Positions**, tap the take information below a card to listen or edit
   notes without changing the saved microphone coordinates. Tap the card itself
   to preview its position. Filter by project and song or search by tag.
5. Export session notes for the filtered list and keep the JSON beside your
   Cubase session. This is a human-readable reference for matching tracks and
   filenames. It does not import a Cubase project, send MIDI or control the DAW.

Use the separate position library export for a restorable backup. The library
includes equipment context and notes. Audio bytes are excluded from both exports.
When restoring on another device, reattach the original clips. Unlinking a file
or deleting a position leaves cached copies available for undo. To remove cached
audio use **Positions → Manage and export positions → Clear local audio copies**.
This removes all cached clips for this browser origin, including those for other
songs. Browser storage may also be cleared by privacy settings or storage limits.

### Three-dimensional microphone preview

Select **3D**, then **Aim** for the exposed cone and the projected capsule axis,
**Studio** for the cloth, cabinet, room and lighting, or **Technical** for the
wireframe inspection view. The target is the intersection with the nominal
grille plane, even when the decorative cone is recessed. Use **Aim on preview**
to move the microphone instead of orbiting the camera. **Mic close-up** and
**Whole rig** change framing. The recording lock still applies to aiming.

The studio uses locally bundled Three.js (see software/vendor/THREE-LICENSE.txt).
Mesh, cloth, leatherette, metal, cone, wood and room details are procedural,
with no external downloads. Geometry is cached and shadows update on scene
changes. Close-up hides reference envelopes. The simplified microphone shells,
holder, motors and hanging lead are illustrations, excluded from clearance
calculations. A reviewed cable path replaces the decorative lead. Use measured
geometry and independent verification before considering physical operation.

HTTP uses ES modules. For direct file opening, regenerate the offline package
with `python software/build_twin.py` after changing either twin module or the
vendored Three.js source. Browsers without gzip stream support for local files
or without WebGL use the Canvas preview. Test with `python tests/studio_render.py`
and `python tests/studio_navigation.py` using Chrome and Playwright.

#### Microphone appearance references

The offline WebGL preview uses original procedural shells. The three visual
profiles use the following references for external dimensions.

- [Shure SM57 dimensional drawing, page 6](https://pubs.shure.com/view/guide/SM57/en-US.pdf) — length 157 mm, maximum diameter 32 mm, connector end diameter 23 mm.
- [Sennheiser MD 421-II specifications](https://www.sennheiser.com.cn/globalassets/digizuite/47848-en-md-421-ii-product-specification-v1.1-en.pdf) — black version, length 215 mm, cross-section 46 by 49 mm. The existing rig axes use 49 mm horizontally.
- [Sennheiser e 906 dimensional drawing, page 2](https://www.la-bs.com/objetsmultimedia/5827/FR/E906_SENNHEISER_dt.pdf) — 134.1 mm long, 55.1 mm wide, 34 mm deep. The visual model interprets the 66.1 mm dimension as the head length. The collision envelope uses the full outer dimensions. The midpoint is a simulation datum, not a measured diaphragm position.

The grille pitch, corner radii, surface finishes, switch details, lettering,
clip and capsule location are illustrative. Markings use ordinary text.
Neither the simplified Canvas fallback nor the detailed WebGL models are
metrology references. Validate against the actual microphone and original
holder before using their dimensions for mechanical design.

With aiming on the preview disabled, click the microphone body or grille to focus the camera. Use **Whole rig** to restore the full inspection view.

#### Inspect the microphone mount

In the WebGL preview, turn off **Aim on preview** and click a clip, the pivot
or the stand socket. The camera centers on the mount. Drag to orbit and inspect
the jaws or slide. Select **Whole rig** to bring back the reference volumes.
The XLR selection determines whether the visual lead leaves axially or through
a lateral elbow. A user-defined cable path still takes precedence.

The visual references are the [Shure A25D](https://help.shure.com/en-US/products/accessories/a25d)
for the SM57, the [Sennheiser MZA 421](https://spares.sennheiser.com/catalog/product/000984-md-421-ii)
sliding adapter for the MD 421-II, and the [MZQ 100](https://www.sennheiser.com/en-us/catalog/products/microphones/e-906-500202)
for the e 906. The e 906 face marked FRONT points toward the speaker.
In the e 906 microphone close-up, orbit to the speaker side to inspect the wire grille and FRONT marking. The cabinet clears automatically in this view. The uninterrupted grilles, labelled collar and shaft switch are modelled from five supplied photographs. The MZQ 100 clip is an estimate. The rear switch is decorative. Do not use the rendered clip to verify physical clearance.
The clips, threads, latch, cable exit and pivot offsets are visual estimates.
They do not change the collision model, validate clearance or define a mounting
interface. See issues #6 and #22 for physical verification.

#### Inspect the XLR exit and MD 421-II shoe

Choose **Camera and connector** to switch between a straight and a right-angle
female XLR. With aiming off, click the plug or strain relief to focus it.
These generic, unbranded models show the visible portion of a mated cable
connector. The cable leaves the end of the flexible sleeve. The visual
profile is shorter than the conservative reference envelopes. Those envelopes,
rather than the decorative mesh, continue to drive engineering checks.

The MD 421-II adapter follows the [Sweetwater MZA 421 photo gallery](https://www.sweetwater.com/store/detail/MZA421--sennheiser-md-421-mic-stand-adapter).
Click the holder to inspect the narrow sliding rail, ribbed release, curved
arm and split stand socket. The pivot sits at the end of the arm toward
the XLR connector, away from the capsule. The 40-degree socket tilt is an illustrative setting.
The arm length, pivot, thread and contact surfaces are estimated from photos.
This visual model does not change aiming, collision checks or calibration.
