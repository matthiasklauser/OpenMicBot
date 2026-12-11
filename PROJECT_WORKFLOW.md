# OpenMicBot — Project management operating rules

**Owner's decision (2026-12-11): the GitHub Project is OpenMicBot's single shared task board and default source of future development priorities.**

The project has been created by its owner. The GitHub app connected to this chat **does not currently expose GitHub Projects v2 board read/write actions**; therefore no board cards or project fields are claimed to be populated yet.

## Project URL and connection

**Project link:** *Pending the exact URL from the owner.*

**Repository:** [matthiasklauser/OpenMicBot](https://github.com/matthiasklauser/OpenMicBot)

**Bootstrap inventory:** [planning/project_portfolio.json](planning/project_portfolio.json) — 26 open Issues + 7 actual merged PRs. Not a live mirror. An overview is available at [planning/PROJECT_BOARD.md](planning/PROJECT_BOARD.md).

## Suggested views

- **Board:** grouped by `Workflow` with Backlog, Ready, In Progress, Review, Done and Blocked.
- **Priority queue:** table sorted P0 → P1 → P2 → P3; filter completed work out.
- **Roadmap:** group by `Target version` (v0.9, v1.0, v1.1, Future, Ongoing).
- **Area:** group/filter by Mechanical, CAD, Simulation, UX, Safety, Software, Firmware, etc.
- **History:** completed merged PRs, never superseded unmerged drafts.

Suggested custom single-select fields are `Workflow`, `Priority`, `Area`, and text `Target version`. GitHub Projects already includes a built-in `Status`; it can retain Todo/In Progress/Done while `Workflow` tracks Blocked/Ready/Review.

## Initial import

Use a GitHub CLI identity with GitHub Projects access:

```bash
gh auth status
gh auth refresh -s project
python3 scripts/sync_github_project.py \
  --project-url 'https://github.com/users/matthiasklauser/projects/NUMBER'
python3 scripts/sync_github_project.py \
  --project-url 'https://github.com/users/matthiasklauser/projects/NUMBER' \
  --apply --create-fields
```

Replace `NUMBER` with the **actual project number**, or use the real organization-owned URL. The script runs a dry-run first, links the project to the repository, adds existing GitHub Issues and actual merged PRs, and sets available fields. It is designed to avoid duplicate cards. It never writes secrets, deletes branches or marks unfinished physical engineering as complete.

Verify the result in GitHub Projects and enable the built-in project **auto-add** workflow for `matthiasklauser/OpenMicBot` Issues and PRs. This native auto-add rule means newly created work is linked to the board even when an assistant is only allowed to create Issues. If the project is private, contributors also need appropriate project access.

**Do not store a Personal Access Token in repository content or send it to the assistant.** A token with the GitHub CLI `project` scope is managed locally by GitHub authentication.

## Daily development loop

1. **Read the Project board**, select the highest-priority Ready item that has no unresolved blockers.
2. **Link any new work to an Issue** before implementation. Define target behavior and completion tests.
3. **Set Workflow to In Progress** and make the development branch/PR.
4. **Review acceptance criteria, code and tests**, update PR links and set Review.
5. **Merge green PR**; close Issue only when all acceptance criteria are met, then mark the Project card Done. Partial research remains In Progress or Blocked.
6. New findings get their own Issues and dependency links; do not hide them in chat notes or static roadmaps.
7. Keep conceptual and physical safety completion distinct. No simulation passes certify powered motion.

The initial priority order is #17 (Project integration), #23 (unified geometry), #22 and #9 (original clips/coaxial pivot), #25 (profiles), #29 (offline controller emulator). Mechanically blocked tasks #1/#3/#5/#6/#18/#19 require verified parts and safety reviews.

## Historical status conventions

- **Done:** merged #2, #7, #8, #10, #11, #15, #16, covering concept-source development v0.2.5–v0.8.
- **Not separate Done items:** closed-but-unmerged #12 and #14. Both were superseded by merged #15.
- **Still open:** original physical engineering Issues #1, #3, #4, #5, #6, #9 and UX #13, plus new scope Issues #17–#35.
- Merged code is not equivalent to a manufactured, dimensionally verified robot.

## Why this repository also includes an inventory

The inventory is a one-time migration seed and offline reference for project onboarding. Once GitHub Projects is live, **board fields win in case of conflict**. Update each Issue in GitHub, not both a spreadsheet and the Project. The only required permanent planning documents are project policy, technical roadmap and source code; the board is the execution tracker.
