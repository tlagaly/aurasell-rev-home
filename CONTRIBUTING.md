# Contributing

This is a one-designer project built with an AI pair. The process is the same one a product team would use, so it is easy to review.

## Flow

1. Every piece of work starts as an issue, grouped into a milestone that matches a build phase.
2. Branch from `main`: `feat/short-name`, `fix/short-name`, `docs/…`, `chore/…`.
3. Write [Conventional Commits](https://www.conventionalcommits.org/). Merges are squash-only, so the PR title is the commit that lands on `main`. CI checks the title, and its type feeds the changelog.
4. Open a pull request using the template. Fill in "AI involvement": what the AI drafted, what you changed, and what you rejected.
5. CI must pass and the PR needs a review before it merges. Merges are squash-only, so the PR title must also be a conventional commit.
6. Release Please keeps a release PR open. Merging it tags a version, updates `CHANGELOG.md`, and that version is what is live.

## Local checks

```sh
npm ci
npm run format:check && npm run lint && npm run typecheck && npm test
npm run build
```

## Working with AI

AI agents follow [AGENTS.md](AGENTS.md). The short version: small PRs, tests with logic, no self-merging, no real data, and an honest record of who did what.
