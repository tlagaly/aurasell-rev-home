# 3. Evolve the Aurasell look through tokens

- Status: accepted
- Date: 2026-12-16

## Context

The concept should feel like Aurasell, and also show a more polished direction. Today's rep home mixes a gauge, several greens and an amber arc, and every card shouts at the same volume.

## Decision

Keep what makes it recognizable: the dark navy sidebar (`#141623`), the light workspace, violet as the AI's voice, and a gradient edge on things the AI wrote or changed. Give color a job: neutral by default, violet only for AI, and one small signal palette (up, down, steady, caution) that only ever means movement or trust.

Type: Inter for UI with tabular numerals. The written brief uses Source Serif 4 so it reads like a note from a chief of staff, not another widget.

Motion: 120ms for hovers and presses, 220ms for panels, 420ms for layout changes, one easing curve `cubic-bezier(0.2, 0, 0, 1)`, springs for the scrubber. Reduced motion is respected.

## Amendment, Dec 16

The axe check in CI failed the first versions of the muted text, up and caution colors on contrast. They are now `#696c80`, `#177a4f` and `#93600f`, and every text pairing is 4.5:1 or better.

## Consequences

All values live in `src/styles/index.css`. Components never use raw hex values.
