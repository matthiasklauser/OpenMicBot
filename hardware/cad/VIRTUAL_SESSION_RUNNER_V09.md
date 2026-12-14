# Virtual session runner

Explicit start, pause, abort and elapsed-time stepping for virtual sessions. Each move invokes the session review callback before enqueue. The runner executes atomic virtual ticks, waits for idle and configurable settling time (0–60000 ms), then confirms a simulated capture marker. Pause freezes runner progression; abort faults the virtual controller. Faults halt runner progression but do not independently clear the controller queue. No audio, physical transport or real-time motion guarantee. UI integration is separate.

Studio exposes start/resume, pause, abort, settling time and capture progress. Animation frames advance the atomic virtual runner and redraw the displayed pose. Competing manual controller buttons are disabled while the runner is running or paused; simulated stop aborts the runner. This is not interpolated motion or physical safety control. Scene edits during a session are not globally locked.
