# Virtual session runner

Explicit start, pause, abort and elapsed-time stepping for virtual sessions. Each move invokes the session review callback before enqueue. The runner executes atomic virtual ticks, waits for idle and configurable settling time (0–60000 ms), then confirms a simulated capture marker. Pause freezes runner progression; abort faults the virtual controller. Faults halt runner progression but do not independently clear the controller queue. No audio, physical transport or real-time motion guarantee. UI integration is separate.
