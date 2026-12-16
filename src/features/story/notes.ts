/**
 * Design notes pinned to the screen in Notes mode. Annotations are data, not markup:
 * components only carry a data-note id, so the story can change without touching UI.
 */
export type Evidence = 'Observed' | 'Hypothesis'

export interface Note {
  id: string
  title: string
  body: string
  principle: string
  evidence: Evidence
}

export const NOTES: Note[] = [
  {
    id: 'brief',
    title: 'A brief, not a grid of tiles',
    body: 'People tune out dashboards ("I used to have a dashboard with 27 metrics... understood nothing"). The home opens on a short note that says what moved, what it means and what to do, and every line has a source.',
    principle: 'Proactive, not reactive',
    evidence: 'Observed',
  },
  {
    id: 'scrubber',
    title: 'The home knows where it is in the quarter',
    body: 'A quarter builds to a climax and resets. What matters on day 3 isn’t what matters on day 80, so the home changes shape by phase. The brief and the number stay put so the VP never loses their bearings.',
    principle: 'The drum beat',
    evidence: 'Hypothesis',
  },
  {
    id: 'number',
    title: 'One number, with its history attached',
    body: 'Leaders keep a "true" number in a side spreadsheet because they don’t trust the CRM. The headline is the VP’s own call, shown next to what has actually closed.',
    principle: 'Trajectory over snapshot',
    evidence: 'Observed',
  },
  {
    id: 'trajectory',
    title: 'The shape of the line is the trust signal',
    body: 'Every competitor has a "what changed" waterfall. This shows the path instead: who moved the commit, when, and how often. A commit that has been steady for six weeks means something different from one that jumped yesterday.',
    principle: 'Trajectory over snapshot',
    evidence: 'Hypothesis',
  },
  {
    id: 'callers',
    title: 'Calibration as a track record, not a leaderboard',
    body: 'Rep, manager, AI and VP calls sit side by side, each scored against what actually closed in past quarters. Honest calls earn credibility, optimism stops looking good, and the AI earns trust the same way people do.',
    principle: 'Calibration, not judgment',
    evidence: 'Hypothesis',
  },
  {
    id: 'health',
    title: 'Data health next to the number',
    body: '"Every month before our forecast review it’s the same ritual: pull the report, don’t trust it, spend half a day fixing the same handful of things." Exceptions show up with an owner and an age, and they’re already routed to the owner.',
    principle: 'Proactive, not reactive',
    evidence: 'Observed',
  },
  {
    id: 'changes',
    title: 'What changed, with small swings held back',
    body: '"What changed since last time" was the top need in the research. Swings under $100K are held back unless they match a known slip pattern, so the page doesn’t cry wolf.',
    principle: 'Trajectory over snapshot',
    evidence: 'Observed',
  },
  {
    id: 'disagree',
    title: 'Disagreement is the useful signal',
    body: 'Where the rep says commit and the AI doesn’t is where a VP’s question is worth the most. The AI states why, with evidence.',
    principle: 'Calibration, not judgment',
    evidence: 'Hypothesis',
  },
  {
    id: 'coverage',
    title: 'Loud only when it’s thin',
    body: 'In Reset the question is whether there’s enough pipeline for this quarter and next. Coverage gets a warning color only below what past quarters needed.',
    principle: 'Proactive, not reactive',
    evidence: 'Hypothesis',
  },
  {
    id: 'lessons',
    title: 'Last quarter’s misses become this quarter’s watch list',
    body: 'Slips are grouped by buyer-side cause, like single-threading or silence after a good call. The home then watches for those patterns early.',
    principle: 'Misses as signal',
    evidence: 'Observed',
  },
  {
    id: 'queue',
    title: 'Only what needs the VP’s weight',
    body: 'The VP’s real levers are a discount, an exec call, or unblocking legal ("he wants to know if any deals need a big discount to close"). The Close-phase home is a short queue of exactly those, and everything else stays with the managers.',
    principle: 'Decisions with memory',
    evidence: 'Observed',
  },
  {
    id: 'reasoning',
    title: 'AI that shows its work',
    body: 'Practitioners trust AI that cites sources and asks before acting. Each claim points at something you can check: who joined calls, when the buyer last replied, how similar deals ended.',
    principle: 'Calibration, not judgment',
    evidence: 'Observed',
  },
  {
    id: 'lever',
    title: 'One step from seeing to doing',
    body: 'Aurasell already names deals that need action, but it stops at the recommendation. Here the action is right there, and an agent does the prep.',
    principle: 'Decisions with memory',
    evidence: 'Observed',
  },
  {
    id: 'composer',
    title: 'Approval first, through the manager',
    body: 'Nothing is sent until the VP approves, the same pattern as Aurasell’s Prospecting Agent. It goes through the manager so the VP isn’t going around them. The reason is one line, or it doesn’t get written.',
    principle: 'Decisions with memory',
    evidence: 'Hypothesis',
  },
  {
    id: 'memory',
    title: 'The loop closes on its own',
    body: 'Nobody in the research describes following up on an intervention. Six days later the home says whether it worked. Over a quarter, that record teaches the team which moves actually work.',
    principle: 'Decisions with memory',
    evidence: 'Hypothesis',
  },
  {
    id: 'decisions',
    title: 'Decisions with memory',
    body: 'Every VP decision is kept with its reason and its outcome. It becomes evidence in the story upward at quarter end.',
    principle: 'Decisions with memory',
    evidence: 'Hypothesis',
  },
  {
    id: 'path',
    title: 'How it got here, in plain sentences',
    body: 'The deal’s whole history reads newest first: calls, slips, upsizes and buyer signals. It’s harder to prop up a number when its path is visible.',
    principle: 'Trajectory over snapshot',
    evidence: 'Hypothesis',
  },
  {
    id: 'story-draft',
    title: 'The story upward, drafted before anyone asks',
    body: 'In the Account phase the VP has to explain the quarter to the CRO and board. The draft leads with what we learned, not just what we hit. Our research had almost no evidence on board prep, so this is the least validated part.',
    principle: 'Misses as signal',
    evidence: 'Hypothesis',
  },
  {
    id: 'calibration',
    title: 'How close were we, and why',
    body: 'Each caller’s week-6 call against the result. Shown privately to the person and their manager first, never as an org-wide ranking.',
    principle: 'Calibration, not judgment',
    evidence: 'Hypothesis',
  },
]

export const NOTE_BY_ID = new Map(NOTES.map((n) => [n.id, n]))
