# OpenMicBot — Issues-first project management

**Decision:** GitHub Issues are the single active backlog and day-to-day planning system. No GitHub Projects board is required, and no separate project-card synchronization should be performed.

## Start here

- [Open Issues](https://github.com/matthiasklauser/OpenMicBot/issues) — work to do
- [Closed Issues](https://github.com/matthiasklauser/OpenMicBot/issues?q=is%3Aissue+is%3Aclosed) — completed or explicitly declined tasks
- [Merged Pull Requests](https://github.com/matthiasklauser/OpenMicBot/pulls?q=is%3Apr+is%3Amerged) — code history and delivery milestones
- [Issue #23](https://github.com/matthiasklauser/OpenMicBot/issues/23) — unified parametric geometry, proposed next offline software task

The owner created a GitHub Project but **chose not to use it**. Avoid maintaining the Project alongside Issues. The earlier `planning/project_portfolio.json` and `planning/PROJECT_BOARD.md` files are **archived onboarding snapshots**, not current task/status sources.

## Required Issue metadata

Every new Issue should record:
- **Area:** Mechanical, CAD, Simulation, UX, Software, Firmware, Safety, Cable, QA, Documentation, Audio, DAW or Future.
- **Priority:** P0 (blocking or safety-critical), P1 (next actionable work), P2 (later), P3 (future).
- **Target:** v0.9, v1.0, v1.1, Future or another named milestone when helpful.
- **State:** normally GitHub Open/Closed; use *Blocked*, *Ready*, *In progress* or *Review* as context in the Issue body or labels. Do not equate merged reference code with physically complete hardware.
- **Acceptance criteria:** actionable checkboxes and tests.
- **Blocked by:** GitHub Issue links and missing measurements/hardware.

The Issue template in `.github/ISSUE_TEMPLATE/development_task.yml` is the canonical intake form. Use GitHub labels for categorization when available; the Issue body is sufficient if a label has not been configured.

## Development loop

1. Read and prioritize open Issues; do the highest-priority unblocked work.
2. Create any newly discovered task as a GitHub Issue before doing it.
3. Develop in a branch, document evidence/tests and link the Pull Request to its Issue.
4. Run automated tests and review current-head CI.
5. Merge when validated; close the Issue only if **all its acceptance criteria** are met.
6. Put unresolved follow-up risks into existing or newly created Issues. Do not keep a parallel kanban JSON, checklist or Project board.

## Initial working order

- **#23:** unify adjustable cabinet, mic/XLR, carriage and pivot proxy geometry into a shared Python/JavaScript/configuration contract.
- **#22 and #9:** universal original-holder adjustment and coaxial yaw packaging (concept only until measurements).
- **#25:** user-friendly offline saved profile handling.
- **#29:** purely simulated motion-state emulator with explicit blocked hardware interface.
- **#18/#19:** Y fall protection and E-stop/endstops, mandatory before physical operation.
- Continue tracked requirements in existing Issues #1, #3, #4, #5, #6 and beyond.

## Historical implementation

Merged PRs **#2, #7, #8, #10, #11, #15, #16** implemented v0.2–v0.8 research tools, tests, parameter support and branding. Closed-unmerged PRs #12 and #14 were superseded by #15. Merged concept code is not proof of completed hardware.

Any historical Project importer exists only for provenance and is **not part of the current workflow**. Do not invoke it.
