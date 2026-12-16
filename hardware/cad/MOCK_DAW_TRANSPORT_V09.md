# Mock DAW transport

An in-memory adapter for testing capture-marker publication independently of a DAW or controller. The interface is connect, disconnect, publish and status. Marker IDs are idempotent, conflicting duplicates and out-of-order indices are rejected, and reconnect retains markers within the same instance. The adapter is bounded to 1024 markers and has no network, MIDI, OSC, recording or motor commands.

A future transport must separately establish the exact Cubase version, supported host OS, documented remote interface, permissions, acknowledgement semantics and failure recovery. A mock acknowledgement is not proof of audio recording. Never route incoming DAW messages to physical motion without a separately validated safety controller. The adapter runs in memory inside Studio.

Studio integration: connect/disconnect and sync controls publish completed virtual capture markers. Reconnection replays the current session prefix using stable per-session indices; duplicate publication is harmless. A new or discarded session resets the in-memory marker store while preserving the mock connection preference. Transport errors are displayed separately and do not initiate movement or represent recording success. No persistence beyond the session instance.

Clear mock markers resets only the local marker list and retains connection state. Sync or the next connected session update replays completed captures. Clearing markers leaves the controller and session unchanged.

Publishing a validated sidecar requires a mock connection. The marker list is independent of automatic session replay. Publishing the same checkpoint twice leaves one copy. Clear sidecar markers before switching checkpoints. Publication does not record audio or send data outside Studio.
