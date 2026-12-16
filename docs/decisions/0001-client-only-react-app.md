# 1. A client-only React app, not a design file or a deck

- Status: accepted
- Date: 2026-12-16
- Deciders: Tyler (human), drafted with Claude

## Context

The concept is about time: the leader home changes shape across the quarter. A product team also trusts what it can click. The brief asks for a research synthesis, an annotated concept, a daily action flow, a release and validation plan, and a leadership approach.

## Decision

Build one Vite + React + TypeScript app with no backend. The narrative is a layer over the live prototype (story and notes modes), not a separate deck. AI text is scripted per state rather than calling a model at runtime.

## Consequences

- One public link carries every deliverable.
- No server, keys or runtime cost, so the link never breaks.
- Scripted AI text is reliable in a live review, but it is not a demonstration of a real model. The story says so.
- Chart and timeline marks are hand-rolled SVG, so they cost more to build than a chart library, and they don't pull the design back toward the waterfall charts every competitor already has.
