# Portable position presets

Versioned JSON library, maximum 128 unique IDs. Each preset stores a name and X/Y/Z in mm and A in degrees. Import validation strips unknown fields and forces verified false. A preset can produce an enqueue request for the local virtual protocol. It does not store cabinet identity, microphone profile, calibration or collision review; compatibility must be checked before use. No automatic execution or DAW transport. UI and persistence remain future work.

Studio now supports local browser persistence, explicit save/delete, JSON export/import with replacement confirmation, loading target coordinates for review and explicit virtual queueing. Import is capped at 256 KiB. No automatic movement on import or selection. Presets are origin-local and do not include calibration or scene identity.

New Studio presets include a serialized scene context excluding the top-level pose. Queueing via the preset UI requires an exact context match and coordinates within current travel. Legacy presets remain readable and can load a review target, but must be saved again to bind context. Exact serialized equality is conservative and may reject equivalent configurations. This is not collision checking or physical calibration.

Path review samples 121 poses from the displayed pose to the selected preset and exports the report. Preset queueing separately recomputes from the idle homed virtual controller pose, requires an empty queue, and rejects sampled geometry warnings. This conservative reference check includes plate and drive AABB pairs; it does not establish continuous clearance, cable clearance, physical safety or apply to other queue entry points.

Explicit preset path review now publishes the sampled geometry to the existing 3D motion overlay without moving the displayed pose. Configured dynamic cable routes are reviewed at the same endpoints; sampled cable warnings block preset queueing. Missing or fixed-only cable routes are not reviewed by this preset path. No continuous clearance or physical safety guarantee.
