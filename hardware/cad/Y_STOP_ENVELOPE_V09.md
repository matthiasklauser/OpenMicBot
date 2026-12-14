# Parametric Y mechanical stop envelope

Related #18, #21, #23. All dimensions are measured in a common vertical datum, increasing upwards. Guide limits describe the usable carriage envelope, not nominal rail length. Carriage extents are distances below and above its reference point. Stop coordinates are the reference-point positions at first mechanical contact, not mounting hole coordinates. Travel limits describe the requested operating range.

The screening module compares four margins: clearance from each guide limit at stop contact, and separation of each operating limit from its corresponding stop. Each must meet the user-supplied reserve. Unknown inputs block a complete result; no dimensions are assumed. The reserve must be determined independently from actual tolerances, compliance and stopping behavior. A geometric pass is not a strength or safety approval.

This is a one-dimensional concept check only. It does not model stop deformation, impact force, fasteners, off-axis loading, switch overrun, cable routing, or the independent passive retention mechanism. Physical measurement, full 3D interference review and qualified mechanical verification remain required. Synthetic test dimensions are not fabrication dimensions.

Studio provides nine blank measurement fields, review and JSON export. Changing a field invalidates the displayed result. This panel is independent of controller limits and does not change the scene or authorize motion.

A scaled vertical SVG schematic compares guide, stop, travel and carriage extents at both contacts. It clears on input changes and incomplete review. It is a 1D diagram, not a 3D CAD model or collision certification.
