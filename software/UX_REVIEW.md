# Parametric Rig Studio — UX review

## Goals

Help a first-time user explore a cabinet or microphone layout without knowing
the final physical enclosure dimensions. This is a standalone **offline concept
tool**, not a machine operator panel.

The visual workflow is now:

1. **Cabinet setup.** Select an example, edit envelope size and use the speaker
   arrangement panel to place individual speakers.
2. **Live mechanical preview.** Switch between front, top, side and isometric
   views, select an individual target speaker, microphone and XLR type.
3. **Explore a position.** Edit X, Y, Z and yaw and inspect reference warnings.
   Mark the initial pose to enable a 121-sample visual clearance review.
4. **Save or reuse.** Export/import a JSON profile to continue later.

Advanced structural envelopes and geometric travel suggestions are available
in expandable panels instead of taking up the first-screen workflow.

## Interaction safeguards

- Import/export remain local; no USB, firmware, network or motor interface.
- The number of speakers cannot be reduced below one or increased above
  sixteen using the visible controls.
- A sampled move cannot be triggered without a starting pose. Changing the
  microphone or connector invalidates that starting-pose selection.
- Suggested limits must be explicitly calculated and then applied to the
  **offline** profile. They are never uploaded to any physical controller.
- The page distinguishes **reference warnings** from mechanical safety
  approval. An empty warning list is not proof of fit.

## Accessibility and responsive work

- Every static selector has an explicit label; dynamically generated numeric
  controls wrap their inputs inside labeled elements.
- Clear keyboard focus treatment, mobile single-column arrangement,
  larger touch targets, responsive numeric-field grids, reduced-motion
  support, status announcements and coherent headings.
- No externally hosted fonts, images, JavaScript or CSS assets.

## Remaining verification

The Node test checks references to the critical UI elements, local file
dependencies and accessibility hooks. This is **not a true browser,
keyboard, screen-reader or mobile-device test**. The project still requires
manual verification in Firefox, Chromium/Chrome and Safari, including
the user's Catalina-era machine if available.

No automated test verifies actual motor limits or a complete mechanical
assembly. The UX work intentionally leaves those areas unchanged.

Tracking issue: #13.

## Brand and multi-studio integration (v0.8)

The UX workstream now also includes a shared app header, local SVG favicon,
consistent Midnight/Slate/Aqua Mint interface tokens and an offline landing
page (`software/index.html`) linking all five historical/current studios.
The repository README uses the same SVG identity. Automated tests cover the
brand asset files, local paths and selected readable color pairs. This
**does not replace** device-specific keyboard, browser or screen-reader QA.

## Explainable warnings and undo history (v0.9 issue #27)

Parametric Rig Studio now provides approximate millimeter overflow explanations
for each canonical enclosure warning; named component labels, axis limits,
speaker-circle bounds and off-axis microphone alignment are explicitly
identified. All results remain **unmeasured bounding-box approximations**.

The offline editor also supports bounded 60-step undo/redo for geometry
inputs, scene loading and selections, without altering saved browser files,
GitHub or controller state. Keyboard shortcuts Ctrl/Cmd+Z and Ctrl/Cmd+Y
work outside editable form controls so native text-input undo is preserved.
Browser and screen-reader testing on the target Catalina-era Mac remains
open under #26. No success badge implies verified real physical clearance.
