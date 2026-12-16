/**
 * The story. Each step drives the live prototype (sets the day, opens a deal, highlights
 * an element) or shows a short page. Written in Tyler's voice.
 */
import type { ReactNode } from 'react'
import { ProblemPage, PrinciplesPage, ReleasePage, LeadershipPage, EndPage } from './pages'

export interface Step {
  chapter: string
  title: string
  body: ReactNode
  page?: () => React.JSX.Element
  day?: number
  deal?: string | null
  highlight?: string
  /** 'clear' resets the VP's decisions; 'brightwater' makes sure that decision exists. */
  decisions?: 'clear' | 'brightwater'
  /** A nudge to try something in the prototype. */
  tryIt?: string
}

export const CHAPTERS = [
  'The problem',
  'The idea',
  'Monday morning',
  'Act on a deal',
  'Quarter end',
  'Shipping it',
  'How I’d lead it',
]

export const STEPS: Step[] = [
  {
    chapter: 'The problem',
    title: 'A number nobody trusts, and no clear next move',
    body: (
      <>
        <p>
          The brief asked me to rethink the Rev home for a VP of Sales. I started with what revenue
          leaders argue about in public: about 150 Reddit threads and 228 G2 reviews, weighted by
          how much discussion each one drew.
        </p>
        <p>
          The pattern was clear. Leaders don’t lack data. They lack a number they trust and a clear
          next move, so they keep a “true” number in a side spreadsheet.
        </p>
      </>
    ),
    page: ProblemPage,
  },
  {
    chapter: 'The idea',
    title: 'Five principles, one drum beat',
    body: (
      <>
        <p>
          I’ve seen this before. I designed Outcome, an OKR platform, and the lesson was that
          snapshots get massaged by the people who own them. The forecast is the sales world’s OKR.
        </p>
        <p>
          So the home should tell the story of the quarter as it unfolds. Five principles came out
          of that.
        </p>
      </>
    ),
    page: PrinciplesPage,
  },
  {
    chapter: 'The idea',
    title: 'The home knows where it is in the quarter',
    body: (
      <>
        <p>
          A quarter builds toward a climax and then resets. A static dashboard shows the same tiles
          on day 3 and day 88. This one changes with the phase: reset, inspect, close, account.
        </p>
        <p>
          This is week 2. The question is whether there’s enough pipeline, so that’s what the home
          leads with.
        </p>
      </>
    ),
    day: 10,
    highlight: 'scrubber',
    tryIt: 'Drag the scrubber at the top to move through the quarter.',
  },
  {
    chapter: 'Monday morning',
    title: 'Week 6 opens on a brief, not a grid of tiles',
    body: (
      <>
        <p>
          It’s Monday, Feb 8, and Thursday’s forecast call is behind us. Maya gets a short note,
          like one from a sharp chief of staff: what moved, what it means, what to do.
        </p>
        <p>Every line has a source. Click one to see where a claim comes from.</p>
      </>
    ),
    day: 35,
    highlight: 'brief',
    decisions: 'clear',
  },
  {
    chapter: 'Monday morning',
    title: 'The number, with its path',
    body: (
      <>
        <p>
          Every competitor has a “what changed” waterfall. I wanted the path instead. A commit
          that’s been steady for six weeks means something different from one that jumped yesterday.
        </p>
        <p>Hover the chart to see each caller’s number on any day.</p>
      </>
    ),
    day: 35,
    highlight: 'number',
  },
  {
    chapter: 'Monday morning',
    title: 'Calibration, not judgment',
    body: (
      <>
        <p>
          Rep, manager, AI and Maya’s own calls sit side by side, each with a track record from the
          last four quarters. Reps run about 18% high. The AI has landed within 5%.
        </p>
        <p>
          The point isn’t to catch anyone out. It’s to make honest calls earn credibility, so the
          incentive to prop up the number goes away.
        </p>
      </>
    ),
    day: 35,
    highlight: 'callers',
  },
  {
    chapter: 'Monday morning',
    title: 'Where the calls disagree',
    body: (
      <>
        <p>
          Brightwater jumped to commit the day after the call, with an upsize. The AI disagrees:
          only the champion is engaged, and that pattern sank four of last quarter’s slips.
        </p>
        <p>The AI shows its work. Each claim points at something you can check.</p>
      </>
    ),
    day: 35,
    deal: 'brightwater',
    highlight: 'reasoning',
  },
  {
    chapter: 'Monday morning',
    title: 'Can you trust it?',
    body: (
      <p>
        Data health sits next to the number, as a short list of exceptions with an owner and an age,
        already routed to the owner. No more spending half a day fixing the report before the
        forecast review.
      </p>
    ),
    day: 35,
    deal: null,
    highlight: 'health',
  },
  {
    chapter: 'Act on a deal',
    title: 'In the last weeks, the home becomes a short queue',
    body: (
      <>
        <p>
          It’s week 11. Maya’s real levers are her own weight: a discount, an exec call, unblocking
          legal. The home shows only the deals where one of those changes the outcome. Everything
          else stays with her managers.
        </p>
        <p>This is the daily action flow from the brief.</p>
      </>
    ),
    day: 71,
    deal: null,
    highlight: 'queue',
    decisions: 'clear',
  },
  {
    chapter: 'Act on a deal',
    title: 'One step from seeing to doing',
    body: (
      <>
        <p>
          Brightwater’s CFO has never been on a call. An agent has drafted Maya’s note. It goes
          through Rosa, the manager, so Maya isn’t going around her, and nothing is sent until she
          approves.
        </p>
        <p>She adds one line on why. A reason is one line, or it doesn’t get written.</p>
      </>
    ),
    day: 71,
    deal: 'brightwater',
    highlight: 'lever',
    tryIt: 'Click “Ask for a CFO call”, add a reason, and approve it.',
  },
  {
    chapter: 'Act on a deal',
    title: 'Six days later, the loop closes',
    body: (
      <>
        <p>
          Nobody in the research described following up on an intervention. Did the exec call work?
          Here the home tells Maya on its own: the CFO joined, redlines came back, and a signature
          date is set.
        </p>
        <p>Over a quarter, that record teaches the team which moves actually work.</p>
      </>
    ),
    day: 77,
    deal: null,
    highlight: 'decisions',
    decisions: 'brightwater',
  },
  {
    chapter: 'Quarter end',
    title: 'The story upward, drafted before anyone asks',
    body: (
      <>
        <p>
          After quarter end, Maya has to explain what happened to her CRO. The home drafts it,
          leading with what we learned and how close each call was, not just what we hit.
        </p>
        <p>
          This is the least validated part of the concept. We found almost no evidence on how VPs
          prepare for the board.
        </p>
      </>
    ),
    day: 92,
    deal: null,
    highlight: 'story-draft',
    tryIt:
      'Try the scrubber without the decisions: go back to week 11 and skip them, then come back here.',
  },
  {
    chapter: 'Shipping it',
    title: 'How I’d release and validate it',
    body: (
      <p>
        A concept is a set of bets. Here’s how I’d test them in order, and what would change my
        mind.
      </p>
    ),
    page: ReleasePage,
  },
  {
    chapter: 'How I’d lead it',
    title: 'How I’d lead the work',
    body: (
      <p>
        This was built the way I’d want a team to build with AI: small reviewed changes, written
        guardrails, and an honest record of who did what.
      </p>
    ),
    page: LeadershipPage,
  },
  {
    chapter: 'How I’d lead it',
    title: 'Thanks for walking through it',
    body: <p>Explore it yourself, or read how it was built.</p>,
    page: EndPage,
  },
]
