# Rev home concept

A rethink of the revenue home for a VP of Sales, built as a working prototype with a story layer on top. Made by Tyler Lagaly for a Principal Product Designer interview with Aurasell.

**This is a concept, not an Aurasell product.** Every company, person and number in it is fictional.

Live at [tylerlagaly.com/aurasell/rev-home](https://www.tylerlagaly.com/aurasell/rev-home/).

Work in review always lands on the `preview` branch too, so one link shows the latest:
[aurasell-rev-home-git-preview-tyler-lagalys-projects.vercel.app/aurasell/rev-home/](https://aurasell-rev-home-git-preview-tyler-lagalys-projects.vercel.app/aurasell/rev-home/).

## The idea in one paragraph

A revenue leader doesn't lack data. They lack a number they trust and a clear next move. This home tells the story of the quarter as it unfolds instead of showing a snapshot someone can prop up. It knows where it is in the quarter (reset, inspect, close, account), shows how every number got where it is, scores everyone's forecast calls against what happened, and closes the loop on the VP's own decisions.

## What's in here

- **Story** mode walks through the thinking while driving the live prototype.
- **Notes** mode pins the design rationale to the screen.
- **Explore** mode is just the product. Drag the quarter scrubber and the home reshapes.

## Running it

```sh
npm ci
npm run dev
```

Then open http://localhost:5173/aurasell/rev-home/.

## How it's built

See [AGENTS.md](AGENTS.md) for the stack and rules, [docs/decisions](docs/decisions) for the main technical calls, and [docs/process](docs/process) for the build log.
