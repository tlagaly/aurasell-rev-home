# AGENTS.md

How AI agents (Claude Code and others) work in this repo. Humans: see [CONTRIBUTING.md](CONTRIBUTING.md), which describes the same flow.

## What this is

A concept prototype for the revenue leader's home in Aurasell, built for a Principal Product Designer interview. It is a client-only React app with a story layer on top. It is served at `tylerlagaly.com/aurasell/rev-home/`. It is not an Aurasell product and uses no Aurasell code or data.

## Stack

Vite, React 19, TypeScript (strict), Tailwind v4 with CSS-variable tokens, Motion, Zustand, React Router. Data is generated in `src/data/` from a seeded generator plus hand-written hero deals. No backend, no network calls, no API keys.

## Commands

| Task         | Command                                    |
| ------------ | ------------------------------------------ |
| Install      | `npm ci`                                   |
| Dev server   | `npm run dev` (open `/aurasell/rev-home/`) |
| Format check | `npm run format:check`                     |
| Lint         | `npm run lint`                             |
| Types        | `npm run typecheck`                        |
| Unit tests   | `npm test`                                 |
| End-to-end   | `npm run test:e2e`                         |
| Build        | `npm run build`                            |

Run format, lint, typecheck and unit tests before every push. CI runs all of them plus e2e.

## Layout

- `src/data/` the domain model. Deals are event logs. Anything on screen is computed by replaying events up to "today". Keep it pure and tested.
- `src/features/` screens and flows: `home/`, `deal/`, `story/`, `cover/`.
- `src/components/` shared UI and the app shell.
- `src/styles/index.css` design tokens. Use tokens, never raw hex values in components.
- `docs/decisions/` architecture decision records. `docs/process/` the build log.

## Rules for agents

1. **One issue, one branch, one PR.** Branch names: `feat/…`, `fix/…`, `docs/…`, `chore/…`. Keep PRs small enough to review in ten minutes.
2. **Never push to `main` and never merge your own PR.** A human reviews and merges everything.
3. **Conventional Commits.** `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`. PRs are squash-merged, so the PR title is what lands on `main`, and CI checks it. Keep the subject lowercase.
4. **Credit honestly.** Commits you write end with a `Co-Authored-By:` trailer for the model that wrote them.
5. **Tests come with logic.** Any change to `src/data/` needs a unit test. A new flow needs an e2e test.
6. **No new dependencies without a reason** written in the PR description. Prefer what is already here.
7. **No real data.** Every company, person and deal is fictional. Never add real customer names, logos, or screenshots of Aurasell's product to the repo.
8. **Tokens, not values.** Colors, radii, shadows and durations come from `src/styles/index.css`.
9. **Accessibility is part of done.** Keyboard reachable, visible focus, labels on controls, respects reduced motion.
10. **Log the thinking.** When a PR makes a meaningful product or design decision, add or update an entry in `docs/process/` and say what the human decided and what the AI drafted.

## Definition of done

- CI is green: format, lint, types, unit, e2e, build.
- The PR has a preview link (and the change is merged into the `preview` branch, which keeps one stable preview URL; fix forward there too, never force-push), a screenshot or clip for UI changes, and the "AI involvement" section filled in.
- The story mode still walks start to finish without errors.
