# Offline motion state machine — issue #29

This is a deterministic **software-only XYZA emulator**, intentionally
separate from any controller, serial device, USB port, motor driver,
endstop input, hardware calibration or real-world motion command.

Open `software/motion_emulator.html` in a browser to exercise the
interactive emulator manually. The page uses locally bundled styles,
presets and scripts and requires no network connection.

## States

- **Disconnected:** no profile or position, rejects homing/motion.
- **Unhomed:** a hypothetical virtual rig is configured; rejects motion.
- **Simulated:** virtual axes are homed at the illustrative minima; allows
  commanded interpolation within the configured **virtual** range/rate.
- **Faulted:** command is canceled; a reset transitions to Unhomed and
  requires another virtual home before motion.

Actions: `connectVirtual(config,nowMs)`, `homeVirtual(nowMs)`,
`moveTo(xyza,durationMs,nowMs)`, `tick(nowMs)`, `heartbeat(nowMs)`,
`stop(nowMs)`, `injectFault(reason,nowMs)`, `resetFault(nowMs)`,
and `disconnect(nowMs)`.

All timing is virtual and explicitly advanced with `tick()`. No clock,
timer, network, OS, controller or file access is present in the state
machine. The browser intentionally includes a **manual advance** control
to make watchdog and command behavior observable; it does not pretend to
produce continuous physical movement.

The watchdog faults after no heartbeat for more than 2000 virtual
milliseconds. Requested moves must pass exact-key XYZA, finite-number,
virtual range, nominal rate and duration gates. Deliberate virtual
overtravel/rate violation transitions to Faulted, not simulated motion.
A stop freezes the interpolated virtual pose.

## Design limits

The example rate values are arbitrary illustration, **not derived from
a stepper motor, lead screw, GT2 belt or current controller board**.
A virtual home assigns configured minimum values; it never drives an axis
or checks a real switch. Neither validation nor UI accepts a supposedly
physically verified or hardware-enabled calibration.

**No physical robot should move from these examples.** Hardware motion
requires separate review and explicit hardware access in a future
architecture, and independent Y-axis anti-drop, hard limits, endstops,
emergency stop, original mic/XLR clearance and validated machine geometry.

Unit tests exercise state changes, homing guards, invalid targets, rate
refusal, watchdog, heartbeat, stop, injected faults, reset and time ordering:

```bash
node tests/motion_emulator.test.js
```

This implementation satisfies the defined **offline** portion of #29,
not the hardware firmware work of #28.
