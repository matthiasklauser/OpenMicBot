# Mock DAW transport

An in-memory adapter for testing capture-marker publication independently of a DAW or controller. The interface is connect, disconnect, publish and status. Marker IDs are idempotent, conflicting duplicates and out-of-order indices are rejected, and reconnect retains markers within the same instance. The adapter is bounded to 1024 markers and has no network, MIDI, OSC, recording or motor commands.

A future transport must separately establish the exact Cubase version, supported host OS, documented remote interface, permissions, acknowledgement semantics and failure recovery. A mock acknowledgement is not proof of audio recording. Never route incoming DAW messages to physical motion without a separately validated safety controller. The current adapter is a standalone test component, not yet wired to Studio.
