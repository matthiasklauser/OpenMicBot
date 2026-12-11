# OpenMicBot contributor / agent workflow

**Primary work queue: GitHub Project owned by the repository owner.** The owner created it on 2026-12-11. The exact board URL is to be recorded in `PROJECT_WORKFLOW.md` once available.

## Rules for every code assistant and contributor

1. **Start from the GitHub Project**, inspect the ordered open items and blockers. If the board cannot be accessed through your tool, fall back to the **linked repository GitHub Issues**, and explicitly disclose the inability to read or edit board fields. Do not treat this file as a live copy of the board.
2. Before implementing new work, locate its Issue. If none exists, create one in `matthiasklauser/OpenMicBot` covering goal, acceptance criteria, risk/verification and dependencies. Add the Issue to the Project when technically possible.
3. Pick highest-priority unblocked work that can actually be completed. Before changing files, confirm the relevant baseline and test setup.
4. Work on a feature branch for nontrivial changes; link every pull request to Issue(s) with `Closes #N` when fully resolved or `Refs #N` for partial/investigative work.
5. Keep Project status updated as Backlog → Ready → In Progress → Review → Done, or Blocked when appropriate. **Only claim a status change after GitHub confirms it.** Do not mark an Issue complete merely because sample/reference source code compiles.
6. Merge only tested changes to main, after checking the relevant GitHub Actions runs on the exact PR head.
7. Update docs, tests, and blockers in the same PR; keep `planning/project_portfolio.json` as an initial import ledger, **not** an ongoing separate kanban after GitHub Project is connected.
8. No hardware movement or safety approval without measured mechanics, verified original microphone clips, cable strain relief, Y anti-drop, endstops and E-stop.

## Project scope and constraints

- OpenMicBot is a reuse-first open-source four-axis guitar-cabinet microphone positioner.
- Global coordinate frame: **X horizontal**, **Y vertical up**, **Z away from grille**, **A yaw about Y**.
- Supports **arbitrary enclosure sizes and 1–16 freely positioned speakers** in conceptual reference tools.
- Intended original SM57, MD 421 and e906 clips; capsule-to-clip centers and XLR dimensions are still unmeasured.
- Salvaged CR-10 Mini/Prusa motors, rails and controller remain unverified. No flash/wiring/motor operations from simulation code.
- Parametric Rig Studio and associated offline studies are advisory, not a physical digital twin certification.
- Engineering source code and docs in **English**. Keep consistent OpenMicBot brand identity (see `assets/brand/BRAND_GUIDELINES.md`).

## Discovery links

- [GitHub Issues](https://github.com/matthiasklauser/OpenMicBot/issues)
- [Project work policy](PROJECT_WORKFLOW.md)
- [Current inventory and completed reference work](planning/PROJECT_BOARD.md)
- [Machine constraints](hardware/Design.md)
- [UX and design profile](software/UX_REVIEW.md)
