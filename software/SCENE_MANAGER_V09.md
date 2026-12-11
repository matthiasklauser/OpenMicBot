# Offline named cabinet/microphone profiles (Issue #25)

Parametric Rig Studio now supports up to 50 **browser-local, named**
v0.9 scenes. In the **Save or reuse a design** panel, enter a name to save
your current enclosure, speakers, XYZ/A proposed limits, microphone, XLR,
manual X/Y/Z capsule offset and current pose. Select and load a previous
design, duplicate it or rename it.

Local scene persistence is provided by browser `localStorage` when available.
The data is not synchronized to GitHub or another device. Some older
browsers may disable it for `file://` pages or in private mode. In that case
the UI explains the limitation and the existing JSON export/import remains
available; don't assume that local storage is a permanent backup.

**Data-loss protections:**

- Overwrite requires explicit confirmation.
- Loading a saved scene into the current editor requires confirmation to
  replace unsaved changes.
- Delete requires explicit confirmation; deleted local copies are not
  automatically recoverable.
- Save, rename and duplicate reject empty/invalid names and name conflicts.
- Users can export the current v0.9 JSON scene as an external backup.
- Imported v0.7 profiles are migrated with a visible note that the zero
  capsule offset is a *mathematical unverified assumption*, not a measurement.
- All entries preserve `verified:false` and `hardware_enabled:false` by
  design. Neither saved profiles nor browser storage are firmware settings.

The underlying `scene_manager_v09.js` module takes an injected storage
adapter for deterministic tests and has no network or hardware API. Run:

```bash
node tests/scene_manager_v09.test.js
node tests/scene_profile_v09.test.js
node tests/parametric_ux.test.js
```

This feature fulfills the *offline profile management* acceptance criteria
of Issue #25. Real machine configuration and calibration are separate and
cannot be changed using these saved scenes.

## XYZA Scene Viewer migration (v0.9)

The historic `software/xyza_studio.html` now reads the **same v0.9
scene/geometry contract** as Parametric Rig Studio. It supports the four
illustrative rig presets, individual speaker X/Y selection, unverified manual
capsule X/Y/Z offsets, saved v0.9 JSON scenes and sampling reports with the
canonical warning taxonomy. It no longer calls the old v0.3/v0.4 mic and
rig envelope checkers. Geometry remains an approximate proxy and must not
be used for motor control or physical calibration.
