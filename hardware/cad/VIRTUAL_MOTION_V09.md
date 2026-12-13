# Virtual motion controller

Pure JavaScript simulator with no hardware transport. Configure per-axis virtual min/max/home coordinates. Home sets a virtual pose, enqueue validates targets and stores up to 32 commands, tick consumes one target atomically. Stop clears the queue and invalidates pose; reset returns to unhomed, requiring home before new moves. This is a state-machine model, not timed motion, actual endstop sensing, physical homing or a safety-rated emergency stop. No UI integration yet.
