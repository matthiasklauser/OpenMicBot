# Studio browser regression matrix

The Studio visualization workflow runs offline link-fault and DAW preparation tests in Chromium, Firefox and WebKit using Playwright 1.51.1 on Ubuntu 24.04. Each engine is a separate required test job within the workflow; fail-fast is disabled so all results remain visible. Tests cover virtual homing, link fault and reconnect, preset creation, premature capture rejection and mock connection lifecycle.

Linux WebKit is not macOS Safari and cannot establish Catalina compatibility. Actual Safari on the target Mac, assistive technology, mobile devices, successful capture sequences and performance remain separate qualification tasks. CI does not authorize hardware motion.
