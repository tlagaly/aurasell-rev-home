# Persona panel

Simulated users for testing design ideas on the revenue home. Four personas (two VPs of Sales, a front-line manager and a CRO), built from the research and jobs to be done, look at screenshots and run glance and task tests.

How to run it: see [`.claude/skills/persona-panel/SKILL.md`](../../.claude/skills/persona-panel/SKILL.md). Claude Code picks it up as a skill, and a person can follow the same steps.

- `context.md` what the personas know about the product and company
- `protocol.md` the tests and the answer format
- `tasks.md` the task library (monday-read, close-week-triage, cro-prep, act-on-a-move)
- `scenarios.json` which screens to capture
- `capture.mjs` captures them from a running dev server
- `runs/` each run's raw answers and a `summary.md`

These are not real users. Use the panel to find confusion fast and to retest fixes, then confirm what matters with real VPs.
