# Historical onboarding inventory — archived

**This is NOT a live task board.** OpenMicBot now uses [GitHub Issues](https://github.com/matthiasklauser/OpenMicBot/issues) as its sole task list, and [merged Pull Requests](https://github.com/matthiasklauser/OpenMicBot/pulls?q=is%3Apr+is%3Amerged) as the delivery history.

The snapshot below was created while evaluating GitHub Projects. It is retained for provenance only; issue states, priorities and scope may have changed. Do not update it, import it into GitHub Projects or select work from this snapshot. Follow [PROJECT_WORKFLOW.md](../PROJECT_WORKFLOW.md).

---

# OpenMicBot — central development queue

**Current state:** GitHub Issues and merged Pull Requests are inventoried. The owner has created a GitHub Project, but its URL and Projects-scoped connection are not yet available to this integration. The live board has **not** been populated by this file alone.

**One source of truth:** once the GitHub Project is connected, use its Status/Workflow/Priority/Area/Target version fields and linked GitHub Issues/PRs. The JSON inventory in this directory is a **bootstrap/import snapshot**, not a competing live tracker.

## Priority legend

- **P0:** architectural blockers, design consistency and safety constraints.
- **P1:** next implementation candidates and necessary validation.
- **P2:** later user-facing features and audio workflows.
- **P3:** long-term extensions.

## Current open development work

| Priority | Issue | Area | Proposed workflow | Target |
|---|---|---|---|---|
| P0 | [#1 — Universal capsule pivot, clips and XLR clearance](https://github.com/matthiasklauser/OpenMicBot/issues/1) | Mechanical | Blocked | v0.9 |
| P0 | [#3 — XLR cable service-loop and strain relief](https://github.com/matthiasklauser/OpenMicBot/issues/3) | Cable | Blocked | v0.9 |
| P0 | [#5 — Compact Z-distance stage/guide and lead screw](https://github.com/matthiasklauser/OpenMicBot/issues/5) | Mechanical | Blocked | v0.9 |
| P0 | [#6 — e906 original clip / downward XLR clearance](https://github.com/matthiasklauser/OpenMicBot/issues/6) | Cable | Blocked | v0.9 |
| P0 | [#9 — Coaxial yaw shaft and rearward support clearance](https://github.com/matthiasklauser/OpenMicBot/issues/9) | Mechanical | Ready | v0.9 |
| P0 | [#17 — GitHub Project single work queue](https://github.com/matthiasklauser/OpenMicBot/issues/17) | Planning | In Progress | Ongoing |
| P0 | [#18 — Passive Y anti-drop and safe power-off](https://github.com/matthiasklauser/OpenMicBot/issues/18) | Safety | Blocked | v1.0 |
| P0 | [#19 — E-stop, endstops and physical limits](https://github.com/matthiasklauser/OpenMicBot/issues/19) | Safety | Blocked | v1.0 |
| P0 | [#22 — Original clip/capsule-centered adapters for three mics](https://github.com/matthiasklauser/OpenMicBot/issues/22) | Mechanical | Ready | v0.9 |
| P0 | [#23 — Unified parameter-driven geometry kernel](https://github.com/matthiasklauser/OpenMicBot/issues/23) | Simulation | Ready | v0.9 |
| P1 | [#4 — Fusion production assembly interfaces](https://github.com/matthiasklauser/OpenMicBot/issues/4) | CAD | Blocked | v1.0 |
| P1 | [#13 — Parametric Studio UX and accessibility](https://github.com/matthiasklauser/OpenMicBot/issues/13) | UX | In Progress | v0.9 |
| P1 | [#20 — CR-10 Mini/Prusa parts inventory](https://github.com/matthiasklauser/OpenMicBot/issues/20) | Hardware | Blocked | v0.9 |
| P1 | [#21 — Native Fusion 360 constrained XYZA assembly](https://github.com/matthiasklauser/OpenMicBot/issues/21) | CAD | Blocked | v1.0 |
| P1 | [#24 — CAD-derived WebGL 3D twin and swept volumes](https://github.com/matthiasklauser/OpenMicBot/issues/24) | Simulation | Blocked | v1.0 |
| P1 | [#25 — Profile manager and migrations](https://github.com/matthiasklauser/OpenMicBot/issues/25) | Software | Ready | v0.9 |
| P1 | [#26 — Safari Catalina, Firefox and accessibility QA](https://github.com/matthiasklauser/OpenMicBot/issues/26) | UX | Blocked | v0.9 |
| P1 | [#28 — CR-10 four-stepper firmware architecture](https://github.com/matthiasklauser/OpenMicBot/issues/28) | Firmware | Blocked | v1.0 |
| P1 | [#29 — Offline controller emulator and motion interlocks](https://github.com/matthiasklauser/OpenMicBot/issues/29) | Software | Ready | v0.9 |
| P1 | [#32 — Choose hardware/software licenses](https://github.com/matthiasklauser/OpenMicBot/issues/32) | Documentation | Blocked | v1.0 |
| P1 | [#33 — Release/CI/browser validation gates](https://github.com/matthiasklauser/OpenMicBot/issues/33) | QA | Ready | v1.0 |
| P2 | [#27 — Camera, speaker targeting and conflict explanation](https://github.com/matthiasklauser/OpenMicBot/issues/27) | UX | Backlog | v0.9 |
| P2 | [#30 — Cubase workflow / position preset recall](https://github.com/matthiasklauser/OpenMicBot/issues/30) | DAW | Backlog | v1.1 |
| P2 | [#31 — Repeatability/acoustic A/B experiment](https://github.com/matthiasklauser/OpenMicBot/issues/31) | Audio | Blocked | v1.0 |
| P3 | [#34 — Dual independently controlled microphones](https://github.com/matthiasklauser/OpenMicBot/issues/34) | Future | Backlog | Future |
| P3 | [#35 — Optional Raspberry Pi and remote UI](https://github.com/matthiasklauser/OpenMicBot/issues/35) | Future | Backlog | Future |

**Important:** these are recommended initial field values, not yet live status values in the owner's GitHub Project.

## Completed development history

These pull requests are merged into `main`. That proves code changes were merged; it does **not** certify printed/machined parts, electronics or physical motion.

| PR | Completed software/reference milestone |
|---|---|
| [#2](https://github.com/matthiasklauser/OpenMicBot/pull/2) | v0.2.5 pivot, Fusion reference, Z stage and Pivot Lab (v0.2) |
| [#7](https://github.com/matthiasklauser/OpenMicBot/pull/7) | v0.3 unified XYZA reference (v0.3) |
| [#8](https://github.com/matthiasklauser/OpenMicBot/pull/8) | v0.4 mounting datum and envelope warnings (v0.4) |
| [#10](https://github.com/matthiasklauser/OpenMicBot/pull/10) | v0.5 coaxial pivot design feasibility (v0.5) |
| [#11](https://github.com/matthiasklauser/OpenMicBot/pull/11) | v0.6 972-pose screening and calibration templates (v0.6) |
| [#15](https://github.com/matthiasklauser/OpenMicBot/pull/15) | v0.7 arbitrary cabinet profiles and UX (v0.7) |
| [#16](https://github.com/matthiasklauser/OpenMicBot/pull/16) | v0.8 brand identity, browser tests and launcher (v0.8) |

Unmerged superseded drafts: [#12](https://github.com/matthiasklauser/OpenMicBot/pull/12) and [#14](https://github.com/matthiasklauser/OpenMicBot/pull/14). They were incorporated through merged [#15](https://github.com/matthiasklauser/OpenMicBot/pull/15) and must **not** be counted as separate completed merges.

## Immediate proposed working order

1. **#17** — connect/import the GitHub Project and establish the board as the shared work queue.
2. **#23** — unify the dimension-independent geometry and collision kernels across UI/Python/CAD.
3. **#22 and #9** — refine parametric original-holder alignment and coaxial yaw packaging without inventing measurements.
4. **#25 and #29** — improve profile management and a safe, entirely offline motion-state simulator.
5. **#1, #3, #5, #6, #18, #19** — safety-critical physical mechanical work as measurements become available.

## How to import into your GitHub Project

GitHub CLI supports adding existing Issues and PRs to an existing Project and setting its fields. This repository includes `scripts/sync_github_project.py`, which is **dry-run by default** and requires an explicit `--apply` to make project changes.

```bash
gh auth status
gh auth refresh -s project
python3 scripts/sync_github_project.py --project-url 'https://github.com/users/matthiasklauser/projects/NUMBER'
python3 scripts/sync_github_project.py --project-url 'https://github.com/users/matthiasklauser/projects/NUMBER' --apply --create-fields
```

Substitute the **real URL**, not the placeholder, and run from a clone of the repository. No token belongs in Git or a chat message. The script adds existing Issues and merged PRs; it does not delete anything.

After initial import, enable the board's GitHub Projects **auto-add** workflow for `matthiasklauser/OpenMicBot` Issues and PRs so all new work appears there automatically. See [PROJECT_WORKFLOW.md](../PROJECT_WORKFLOW.md) and [AGENTS.md](../AGENTS.md).

## Known project limits

Real hardware is unavailable and has not been measured. No safe motor motion, cassette interface, original holder or native production CAD has been validated. Concept CAD, offline previews and CI are research/design deliverables only.
