# Offline DAW exchange

Portable JSON sidecar associates virtual capture markers with editable project, track and take labels. It contains a validated session checkpoint and never represents recorded audio. Import validates sequence order and strips motion approval claims. Rename metadata independently of preset geometry. No Cubase project file parsing, API, MIDI or OSC connection is assumed.

## Proposed manual Cubase workflow

1. Prepare and simulate an A/B/A session in Studio.
2. Export a completed or partial checkpoint and create a sidecar using the exchange module.
3. Name tracks and takes manually in Cubase and mirror labels in the sidecar.
4. Store the JSON beside the project, without overwriting native Cubase files.
5. Reopen and validate the sidecar before restoring the virtual session. Actual recording and movement remain manual and outside this prototype.

Confirm exact Cubase version, macOS Catalina compatibility, available remote-control interfaces and licensing before choosing a live transport. UI integration and actual Cubase interoperability tests remain outstanding.

Studio now exposes sidecar creation from a resumable checkpoint, track/take label editing, project naming, JSON export and metadata-only import (5 MB maximum). Import never restores or moves the controller. To resume, use the separate session checkpoint workflow. Native Cubase interoperability remains unverified.
