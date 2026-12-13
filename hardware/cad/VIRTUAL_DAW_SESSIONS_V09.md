# Virtual DAW session reference

A local mock session sequences preset IDs, requires an idle virtual controller before enqueue, and records a simulated capture marker only after the controller reports the expected pose. Supports A/B/A and other sequences. No audio, Cubase API, MIDI, physical transport, scene compatibility or path review is implemented in this mock. It must not be used as a physical controller. UI integration and actual Cubase verification remain outstanding.

Studio integration provides A/B/A preparation, explicit reviewed enqueue, manual virtual tick/play, explicit capture marker confirmation and report export. Each move invokes the Studio scene/travel and sampled path review, including configured dynamic cable. The library is snapshotted at session creation. Discarding a session does not stop or clear the controller. No audio or actual Cubase integration.
