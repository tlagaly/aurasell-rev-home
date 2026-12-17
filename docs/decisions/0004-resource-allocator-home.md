# 0004. The home is a resource allocator, framed by the quarter

Date: 2026-12-16
Status: Accepted

## Context

The first version was a brief on top of a grid of cards. It reused current Aurasell patterns and had no focal point. Tyler's direction: a VP doesn't need the nitty gritty. They need to know where to spend their resources (time, title, pricing authority, the ability to unblock people) and when to step in for their team.

## Decision

- The top of the home is the quarter as one arc: closed won, the AI forecast, the VP's calls, and two landing cones (as it stands, and with their moves). The headline is one sentence about where the quarter lands.
- Below it, "Where to spend yourself" lists moves tagged by the resource they spend. Moves come from hand-written specs in `src/data/moves.ts`, gated by the first day their evidence exists.
- Acting on a move is a shaping step, never a single approve: check each assumption (Right, Not sure, Wrong), shape the move's options, review the draft, give a one-line reason. "Not sure" turns the move into a question for the rep.
- Decisions keep how they were shaped (`VpDecision.shaped`).

## Consequences

- Fewer cards: data health, the trajectory chart and the decision queue fold into the arc and the moves.
- Acting takes longer than one click. That's intended, and it's the first bet to validate.
- Move specs are hand-written for the story's deals. In the product they'd come from an agent's prep.
