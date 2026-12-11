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
