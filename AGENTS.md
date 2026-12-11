# OpenMicBot contributor and coding-agent workflow

## Single source of truth: GitHub Issues

**The user has chosen GitHub Issues, not GitHub Projects, as the sole active OpenMicBot task list.** Do not create, import or maintain GitHub Projects cards. The owner-created Project may remain unused; it is not part of this workflow.

Before every change:
1. Read [open Issues](https://github.com/matthiasklauser/OpenMicBot/issues), their priorities, dependencies and acceptance criteria. Use Issues as the living queue, not a local JSON spreadsheet.
2. Select the highest-priority **unblocked** task that can be progressed. Priorities are `P0` blockers/safety, `P1` next, `P2` later and `P3` future, recorded in Issue bodies/titles or repository labels.
3. For any new feature, test, design, research question or defect, create or reference a GitHub Issue **before** implementation. Define area, goal, acceptance criteria, risk and dependencies. For broad work, split into linked child Issues rather than keeping a hidden to-do list.
4. Work on a feature branch when appropriate; link PRs with `Closes #N` only if all acceptance criteria are satisfied, or `Refs #N` for partial work.
5. Discuss progress on the Issue, set clear open/blocked/ready status in its description or labels, and close only when completion is genuinely demonstrated. Keep physically unverified tasks open even if a simulation script was merged.
6. Merge tested PRs after checking GitHub Actions for the **exact head SHA**. Document limitations and follow-ups as Issues.
7. For milestones and past work, use merged PRs and closed Issues, not a parallel task tracker. `planning/project_portfolio.json` is a historical bootstrap snapshot only and should not be updated.

## Hardware and software constraints

- OpenMicBot is a reuse-first open-source four-axis guitar-cabinet microphone positioner.
- Machine frame: X horizontal, Y up, Z away from grille, A yaw around Y.
- Support arbitrary enclosure dimensions and 1–16 freely positioned speakers as editable concepts.
- Original SM57, MD 421 and e906 clips and exact capsule/XLR dimensions still require measurement.
- Actual CR-10 Mini/Prusa hardware, board revision, rails, switches and drive mapping remain unverified.
- **No physical motion approvals** without Y-axis passive anti-drop, verified mechanical travel and endstops, emergency stop, cable service loops and measured holder/load interfaces.
- Engineering source code and docs in English, explanatory project conversations may be in Swedish. Keep [OpenMicBot identity](assets/brand/BRAND_GUIDELINES.md) consistent.

## Useful links

- [Open Issues — living development backlog](https://github.com/matthiasklauser/OpenMicBot/issues)
- [Issue-first project policy](PROJECT_WORKFLOW.md)
- [Technical roadmap](ROADMAP.md)
- [Merged PR history](https://github.com/matthiasklauser/OpenMicBot/pulls?q=is%3Apr+is%3Amerged)
