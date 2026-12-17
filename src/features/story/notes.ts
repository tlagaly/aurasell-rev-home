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
    title: 'A morning brief',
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
    title: 'One number, with Maya’s own call beside it',
    body: 'Leaders keep a "true" number in a side spreadsheet because they don’t trust the CRM. The big number is the AI forecast as it stands, labeled as such, with Maya’s own call and plan right under it. The headline says what their moves could add and what’s at risk, and the line under it says what to do first.',
    principle: 'Resource allocator',
    evidence: 'Hypothesis',
  },
  {
    id: 'trajectory',
    title: 'The quarter as one arc',
    body: 'Every competitor has a "what changed" waterfall. This shows the path instead: what has closed and how each call moved. From today a cone opens onto the likely range on Mar 31, with the quiet commit in amber and their moves as a dashed upside, all labeled at the edge. Chips turn series on and off and narrow it to one manager’s team. A steady line means something different from one that jumped yesterday.',
    principle: 'Trajectory over snapshot',
    evidence: 'Hypothesis',
  },
  {
    id: 'callers',
    title: 'Calibration as a track record, not a leaderboard',
    body: 'Each caller gets two dots: today’s call, and where their track record says it usually lands. The gap is the picture of trust, readable at a glance. Honest calls earn credibility, optimism stops looking good, and the AI earns trust the same way people do.',
    principle: 'Calibration, not judgment',
    evidence: 'Hypothesis',
  },
  {
    id: 'pulse',
    title: 'The drum beat, and where their head should be',
    body: 'A VP’s job changes through the quarter: build the base, trust the number, spend yourself, tell the story. The top of the rail lights the phase and says the mindset in one line. The health score is built from four parts the VP can check, and what counts most shifts with the phase: pipeline early, data and calls mid-quarter, progress in close week, honest calls after. The weights are a stated model, not a black box.',
    principle: 'The drum beat',
    evidence: 'Hypothesis',
  },
  {
    id: 'health',
    title: 'Quarter health, with its sources',
    body: '"Every month before our forecast review it’s the same ritual: pull the report, don’t trust it, spend half a day fixing the same handful of things." Progress, pipeline and data integrity each get one read and a "Built from" line. Stale commits show up as a count and an ask for RevOps, not as a list of deals for the VP to chase.',
    principle: 'Resource allocator',
    evidence: 'Observed',
  },
  {
    id: 'start',
    title: 'One list of what needs Maya',
    body: 'The persona panel’s top complaint was "I don’t know what to do first." The rail numbers it: the risk to check first, then the moves in the order they matter, then where they can unblock someone. Product shows up only where it touches revenue, with the ship date from the release schedule. No roadmap on the home.',
    principle: 'Resource allocator',
    evidence: 'Hypothesis',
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
    id: 'moves',
    title: 'The road to quarter end',
    body: 'Not widgets: the mental model a VP already uses. The quarter is a road to Mar 31 with a lane per manager. Each deal sits where it closes, sized by amount. An amber ring means commit with no buyer reply in a month, maybe dead. What glows is where their scarce resources (time, title, pricing authority, unblocking people) change an outcome ("[they] want to know if any deals need a big discount to close"). They shape the move on the road. Everything else stays with the managers.',
    principle: 'Resource allocator',
    evidence: 'Observed',
  },
  {
    id: 'shape',
    title: 'Human in the loop, without a yes/no',
    body: 'An approve button trains people to approve. Instead the VP checks what the AI assumed, shapes the move, reads the draft that results and leaves one line on why. It takes a minute, and it’s the minute that keeps the data honest.',
    principle: 'Resource allocator',
    evidence: 'Hypothesis',
  },
  {
    id: 'assumptions',
    title: 'Check what the AI assumed',
    body: 'Every move rests on claims, each with its source. The AI flags its own weak evidence. "Wrong" takes a one-line correction that’s logged on the deal. "Not sure" turns the move into a question for the rep before anything goes to a buyer.',
    principle: 'Calibration, not judgment',
    evidence: 'Hypothesis',
  },
  {
    id: 'options',
    title: 'Shape the move, don’t just approve it',
    body: 'The VP’s judgment lives in the choices: how much discount, who joins the call, what the GC can offer. Each choice says what it costs, like "above your usual limit."',
    principle: 'Resource allocator',
    evidence: 'Hypothesis',
  },
  {
    id: 'reason',
    title: 'One line on why',
    body: 'Leaders override in spreadsheets because the CRM can’t hold a reason. Here the reason is one line, kept with the deal, and the home checks back in six days to say whether the move worked.',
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
    title: 'From the deal to the move',
    body: 'Aurasell already names deals that need action, but it stops at the recommendation. Here the deal links straight to the move on the home, where the VP shapes it.',
    principle: 'Decisions with memory',
    evidence: 'Observed',
  },
  {
    id: 'composer',
    title: 'The draft follows Maya’s choices',
    body: 'The message is drafted by an agent and rewritten as the VP shapes the move. They can edit it by hand. It goes through the manager by default so the VP isn’t going around them. Nothing is sent until they press it.',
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
  {
    id: 'ask',
    title: 'No empty chat box',
    body: 'An empty prompt makes the VP do the hard part: knowing what to ask. These questions are written from their own numbers and change with the phase, like "Where do Priya’s team and the AI see $1.7M of commit differently?" (worded so it doesn’t assume the AI is right) Every answer lists its sources, how sure it is, and what it can’t see, with a person to ask. Typed questions fall back to the closest one the data can answer.',
    principle: 'Honest about gaps',
    evidence: 'Hypothesis',
  },
]

export const NOTE_BY_ID = new Map(NOTES.map((n) => [n.id, n]))
