# Passive Y retention concept review

Issue #18. No design is approved. Motor holding torque, software limits and assumed screw self-locking are not independent passive retention.

Candidate architectures: captive secondary mechanical catch; normally engaged mechanical brake with independent load path; counterbalance combined with independent catch. Counterbalance alone is not retention. Evaluate common-cause failures, attachment integrity, wear, contamination, release during service, full travel, and clearance with the original microphone holder and cable.

The screening calculator reports static gravitational load and gravitational potential energy over a measured possible drop distance. It deliberately does not calculate impact force, select a brake, certify a fastener or approve powered motion. Impact force depends on stopping distance, stiffness, damping and dynamic load paths. Unknown mass or drop distance blocks the screening result. Synthetic tests are not physical evidence.

Before selection: measure total moving mass including cable and holder, center of gravity, available retention envelope and possible drop distance; identify actual guides and fasteners; obtain component ratings and independent engineering review. Define a controlled unpowered test with secondary support, exclusion zone and documented acceptance criteria before any powered operation.

Studio exposes blank measured mass and possible drop distance fields, static load and energy screening, and JSON export. Editing either input invalidates the displayed result. No default dimensions or mass are assumed; the screening does not alter the rig, controller, or release gates.
