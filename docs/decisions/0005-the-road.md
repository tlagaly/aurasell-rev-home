# 0005. The home is a road to quarter end

Date: 2026-12-16
Status: Accepted. Builds on 0004.

## Context

The resource-allocator home (0004) still read as cards: a list of moves, a help panel, an Ask card. Tyler's push: stop thinking in widgets and cards, and find a view that matches how a VP actually runs her team while forecasting and laying the road ahead. Two models were mocked up (the road, and the team around her). Tyler picked the road.

## Decision

- Under the arc, the rest of the quarter is a road to Mar 31 with a lane per manager. Each deal sits where it closes and is sized by amount. Past the finish line, Q2 is already in view.
- Each lane carries the manager's quarter so far and how their calls usually land, so calibration lives with the person, not in a leaderboard.
- Quiet deals (a month without buyer activity) are dashed and marked "?", so stale data shows up where it would mislead.
- The moves that need Maya glow on the road. She opens one and shapes it right there, in the same workspace as before.
- What blocks deals but isn't a deal (data gaps, a feature that ships after quarter end) sits "Off the road", with a person to ask.
- Ask the data sits at the bottom of the road, on the same surface.
- After quarter end the road goes away and the home tells the story of the quarter (unchanged).

## Consequences

- The moves list, the "Help the team" panel and the standalone Ask card are gone from the home. `Moves.tsx` became `MoveWorkspace.tsx`.
- Layout is a pure function (`layoutStops` in `src/data/road.ts`) so it can be tested. In a crowded lane, small deals can lose their label (the name stays in the accessible label and on hover).
- **Given up:** a scannable ranked list. The road trades it for position in time and ownership, which is how a VP talks about the quarter ("what's left on Priya's team before the 31st").

## Evidence

- PR: feat(home): the road to quarter end
- Screens: `../process/img/the-road.png`, `../process/img/the-road-shape-move.png`
