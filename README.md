# Rev home concept

I was asked to rethink the revenue home page for a VP of Sales. This is my answer: a working prototype with a story layer on top, built in three days for a Principal Design Manager exercise with Aurasell.

**This is a concept, not an Aurasell product.** Every company, person and number in it is fictional. It uses no Aurasell code, data or screenshots.

**Live:** [tylerlagaly.com/aurasell/rev-home](https://www.tylerlagaly.com/aurasell/rev-home/)

## The idea

A revenue leader doesn't lack data. They lack a number they trust and a clear next move. So the home doesn't show a snapshot someone can prop up. It shows the quarter as it unfolds: where it lands, how every number got there, how honest each person's calls have been, and the few places where the VP's own time changes the outcome.

The defining decision: the VP is a **resource allocator**. Her scarce resources are her time, her title, her pricing authority and her ability to unblock people. The home's job is to show where spending them changes an outcome, and to keep everything else with her managers.

## How I worked

I ran this the way I'd run a team: I set the direction, made the calls, and used AI as the team that builds, tests and documents. Claude wrote most of the code. I decided what it should be, rejected what didn't work, and set the rules it had to follow.

A few calls that shaped it:

- **I threw out v1.** The first build borrowed Aurasell's existing patterns. When I saw it live, I hated it: stale, hard to scan, no focal point. I had three new directions mocked up, picked a fourth that combined two of them, and we rebuilt around the resource-allocator idea ([#22](https://github.com/tlagaly/aurasell-rev-home/pull/22)).
- **"Stop thinking in widgets and cards."** The home kept drifting into a dashboard. I pushed for the VP's own mental model instead, which became the road: a lane per manager, deals placed by close date, Mar 31 as the finish line ([#24](https://github.com/tlagaly/aurasell-rev-home/pull/24)).
- **Human in the loop, never a yes/no button.** An approve button trains people to approve. Every move asks the VP to check what the AI assumed, shape the options and leave one line on why.
- **Honest about gaps.** I didn't want an AI that acts all-knowing. Every answer shows how sure it is and what it can't see, with a person to ask ([#23](https://github.com/tlagaly/aurasell-rev-home/pull/23)).
- **Test it on people before shipping.** When the road felt disparate, I had a persona panel built (a seasoned VP, a new VP, a frontline manager and a skeptical CRO) and used its findings to decide what to fix first ([#26](https://github.com/tlagaly/aurasell-rev-home/pull/26)).
- **Visual over data-heavy, short copy.** No roadmap on the home, product only where it blocks revenue, and lines short enough to remember.

The full decision log, with what I saw, what I decided and the PR for each, is in [docs/process](docs/process).

## What's in the prototype

- **Story** walks through the thinking while driving the live prototype.
- **Notes** pins the design rationale to the screen, each note marked observed or hypothesis.
- **Explore** is just the product. Drag the quarter timeline and the home reshapes.

The yellow presenter bar switches between them. It's deliberately styled so it can't be mistaken for product UI.

## How it's built

React, TypeScript and Vite on Vercel, run like a real product repo: every change through a pull request, conventional commits, CI with type checks, unit tests, browser tests and accessibility checks on every PR, and a stable preview branch. [AGENTS.md](AGENTS.md) holds the guardrails the AI worked under. [docs/decisions](docs/decisions) records the main technical calls.

```sh
npm ci
npm run dev   # http://localhost:5173/aurasell/rev-home/
```
