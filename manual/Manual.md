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
