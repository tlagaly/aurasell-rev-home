# 2. Serve from /aurasell/rev-home on the personal site

- Status: accepted
- Date: 2026-12-16

## Context

The prototype should live on tylerlagaly.com, which is on Vercel, under `/aurasell/rev-home/`. A process walkthrough will later sit alongside it.

## Decision

- Vite `base` is `/aurasell/rev-home/` and the build writes to `dist/aurasell/rev-home/`, so the output has the same paths on the prototype's own Vercel domain and behind the personal site.
- The personal site adds one rewrite: `/aurasell/rev-home/:path*` to `https://<prototype-project>.vercel.app/aurasell/rev-home/:path*`.
- Client routes fall back to `index.html` through `vercel.json`.
- Every response carries `X-Robots-Tag: noindex`.

## Consequences

Preview deployments work at their own URLs with the same paths. The personal site needs no build changes, only the rewrite.
