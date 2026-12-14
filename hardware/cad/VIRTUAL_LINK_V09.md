# Virtual link and watchdog

A simulation-only transport boundary wraps an existing JSON adapter and virtual controller. Explicit elapsed time makes timeout tests deterministic. Successful protocol responses or explicit heartbeats renew the lease. Expiry, disconnect and malformed responses latch a link fault and call virtual stop. Reset clears only the link fault, never homes or resets the controller. Reconnection is explicit.

The default simulated lease is 1000 ms, not a hardware safety specification. No serial port, board pin mapping, firmware, real motor command or electrical watchdog is implemented. A future hardware interface must be independently reviewed against measured board revision, anti-drop, E-stop, hard stops and release gates. Browser timers are not safety-rated. This standalone module is not yet wired into Studio.
