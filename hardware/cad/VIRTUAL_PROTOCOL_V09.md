# Virtual JSON protocol 0.9

Local in-process adapter only. Requests are JSON strings with version `0.9`, unique string id, command and optional target `{x,y,z,a}`. Commands: status, home, enqueue, tick, stop, reset. Responses contain id, version, ok, state or error, and virtual-only marker. Exact duplicate requests replay cached responses for the last 256 accepted or rejected controller calls; conflicting reuse of cached IDs is rejected. Cached status is historical: use a new ID for fresh telemetry. No serial, network, authentication, physical transport or real-time guarantees. Stop is not a safety-rated command; use a fresh ID for every new command. Timed playback remains a separate UI path.

Studio discrete commands now use the local adapter with incrementing request IDs and a read-only request/response inspector. Timed advance still calls the simulator directly. The inspector is not a network console.
