# Portable position presets

Versioned JSON library, maximum 128 unique IDs. Each preset stores a name and X/Y/Z in mm and A in degrees. Import validation strips unknown fields and forces verified false. A preset can produce an enqueue request for the local virtual protocol. It does not store cabinet identity, microphone profile, calibration or collision review; compatibility must be checked before use. No automatic execution or DAW transport. UI and persistence remain future work.

Studio now supports local browser persistence, explicit save/delete, JSON export/import with replacement confirmation, loading target coordinates for review and explicit virtual queueing. Import is capped at 256 KiB. No automatic movement on import or selection. Presets are origin-local and do not include calibration or scene identity.

New Studio presets include a serialized scene context excluding the top-level pose. Queueing via the preset UI requires an exact context match and coordinates within current travel. Legacy presets remain readable and can load a review target, but must be saved again to bind context. Exact serialized equality is conservative and may reject equivalent configurations. This is not collision checking or physical calibration.
