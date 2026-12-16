---
name: persona-panel
description: Test a design idea on the revenue home with simulated VP of Sales, manager and CRO users. Use when asked to run the persona panel, test with personas, or retest a design change.
---

# Persona panel

Four simulated users test screens of the revenue home. They react to screenshots only, never to code or docs, and report what confused them, especially "what do I do first."

## The panel

Persona definitions live in `.claude/agents/`:

| Agent                       | Who                                        | Best for                                                     |
| --------------------------- | ------------------------------------------ | ------------------------------------------------------------ |
| `persona-seasoned-vp`       | Renee, third-time VP at a scrappy startup  | Glance tests, close-week triage, "would I actually use this" |
| `persona-new-vp`            | Marcus, first-time VP under board pressure | Clarity, trust in the number, managing up                    |
| `persona-frontline-manager` | Tasha, manager on the receiving end        | Whether moves go around managers, fairness, surveillance     |
| `persona-skeptical-cro`     | Owen, CRO who reports to the board         | Whether the number and risks are defensible                  |

Shared files in `tools/persona-panel/`: `context.md` (product and fictional company, no design intent), `protocol.md` (tests and answer format), `tasks.md` (task library), `scenarios.json` (which screens to capture).

## Run it

1. Start the app: `npm run dev`.
2. Add or edit screens in `tools/persona-panel/scenarios.json`. A screen is a day (0 to 95) plus optional click steps.
3. Capture: `node tools/persona-panel/capture.mjs`. Writes `<id>-glance.png` (laptop viewport, for the 5-second test) and `<id>-full.png` to `tools/persona-panel/out/` (gitignored). If Playwright's browser isn't installed, set `CHROMIUM_PATH` to a local Chromium.
4. Start the four personas in parallel. If the `persona-*` agents are registered, use them by name. Otherwise use a general-purpose agent and tell it to read its persona file first. Each prompt names:
   - the persona file, plus `context.md`, `protocol.md`, `tasks.md`
   - the glance screenshots, in order, and the tasks from `tasks.md` to run
   - "Do not read docs/ or src/." and "No em dashes."
   - that it should return its full answer as its final message. The persona agents can only read, so you save each answer to `tools/persona-panel/runs/<date>-<idea>/<persona>.md`.
5. Synthesize into `runs/<date>-<idea>/summary.md`: the "what do I do first" answer, a prioritized table (problem, who hit it, fix), what to keep, and what to retest. Check anything that looks like a bug (numbers that don't add up, missing deals) against the code before you report it.
6. Label the result a hypothesis. These are simulated users from the research, not real VPs, and agreement between them is weak evidence.

## Retest a change

Capture the same scenario ids on the new build, run the same tasks, and compare against the previous run's summary. Report what got fixed, what didn't, and anything new.
