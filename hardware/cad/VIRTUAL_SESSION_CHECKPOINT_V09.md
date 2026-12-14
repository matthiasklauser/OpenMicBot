# Virtual session checkpoints

Portable JSON checkpoint for completed virtual capture markers and a snapshot of the preset library. Rejects pending moves, mismatched sequence prefixes and claims of recorded audio. Import validation does not restore controller state or authorize movement. Resume integration must explicitly re-home/review the current virtual controller before any next move. No real DAW or hardware transport.

Studio now exports resumable checkpoints and imports them into a new session only when the virtual controller is homed, idle and has an empty queue. Import restores markers and preset snapshot without moving the controller. Subsequent explicit queue actions re-review the current path. Maximum input file size 5 MB. No audio or hardware state is restored.
