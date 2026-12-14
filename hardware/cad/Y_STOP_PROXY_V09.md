# Y stop 3D review proxies
The OpenSCAD module and JS box generator share a Y-up datum. They represent the carriage at both contact positions and two stop blocks centered on the measured carriage X/Z reference. All widths, depths and thicknesses are explicit inputs. Missing measurements produce no JS boxes; OpenSCAD has no default instance. The two carriage boxes represent alternative poses, not simultaneous parts.
This is a packaging concept, not a mounting design. Centered blocks may be incompatible with actual guides or drive hardware. No fastener, impact, material, retention or collision certification is implied. Studio integration and native Fusion joints remain outstanding. Test values are synthetic.

Studio now exposes seven additional measured inputs, reuses the vertical envelope fields, and exports review-only 3D bounds JSON. Editing any input invalidates the displayed report. The boxes are not yet drawn in the main 3D scene or included in collision checks.

Reviewed fixed stop blocks now appear in the technical wireframe and WebGL twin. Alternative carriage poses remain report-only to avoid implying simultaneous moving parts. Editing measurements removes the preview. The blocks remain separate from canonical collision geometry and engineering exports; profile changes do not recalibrate their measured world coordinates.

The JS overlap screen compares fixed stop boxes with supplied component AABBs and reports positive overlap along all three axes. Exact face contact is not volumetric overlap; it is not evidence of adequate clearance. Alternative carriage poses are excluded. This standalone screen does not yet participate in Studio motion review, swept-volume checks or controller gates.

Studio now reports fixed stop overlaps against current-pose canonical component and drive bounds, with per-axis depths and red technical wireframe highlights. This is a static screen, not a swept review; exact contact, mounting intent and guide geometry require separate assessment. WebGL conflict coloring and motion gating remain outstanding.
