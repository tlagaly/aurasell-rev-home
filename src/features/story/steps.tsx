/**
 * The story. Each step drives the live prototype (sets the day, opens a deal, highlights
 * an element) or shows a short page. Written in Tyler's voice.
 */
import type { ReactNode } from 'react'
import {
  ProblemPage,
  PrinciplesPage,
  ChoicesPage,
  ReleasePage,
  LeadershipPage,
  EndPage,
} from './pages'

export interface Step {
  chapter: string
  title: string
  body: ReactNode
  page?: () => React.JSX.Element
  day?: number
  deal?: string | null
  highlight?: string
  /** A move to open on the home, so the story can show the shaping step. */
  move?: string
  /** 'clear' resets the VP's decisions; 'brightwater' makes sure that decision exists. */
  decisions?: 'clear' | 'brightwater'
  /** A nudge to try something in the prototype. */
  tryIt?: string
  /** Show the right rail beside the home for this step (it's hidden in the story for room). */
  rail?: boolean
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
    title: 'Six principles, one drum beat',
    body: (
      <>
        <p>
          I’ve seen this before. I designed Outcome, an OKR platform, and the lesson was that
          snapshots get massaged by the people who own them. The forecast is the sales world’s OKR.
        </p>
        <p>
          So the home should tell the story of the quarter as it unfolds. Six principles came out of
          that.
        </p>
      </>
    ),
    page: PrinciplesPage,
  },
  {
    chapter: 'The idea',
    title: 'Keep, change, add, cut',
    body: (
      <>
        <p>
          Aurasell already has good pieces. They’re spread across forecast, analytics and agents,
          and the home is built for reps.
        </p>
        <p>
          So I kept what earns trust, changed what a VP can’t act on, and left one popular thing out
          on purpose.
        </p>
      </>
    ),
    page: ChoicesPage,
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
    title: 'Week 6: the quarter as one arc',
    body: (
      <>
        <p>
          It’s Monday, Feb 8, week 6. The first thing Maya sees isn’t a metric. It’s a sentence
          about where the quarter lands, and one line on what to do first.
        </p>
        <p>
          Every competitor has a “what changed” waterfall. I wanted the path instead: what has
          closed, how each call moved, and a cone from today to the likely range on Mar 31. The
          commit that’s gone quiet sits in amber at the top.
        </p>
      </>
    ),
    day: 35,
    deal: null,
    highlight: 'trajectory',
    decisions: 'clear',
    tryIt: 'Use the chips above the chart to switch to one manager’s team.',
  },
  {
    chapter: 'Monday morning',
    title: 'What changed, in a few lines',
    body: (
      <>
        <p>
          Right under the chart, Maya gets a short note, like one from a sharp chief of staff: what
          moved since Thursday’s call, what it means, what to do. Lead with the bold and you have
          the brief.
        </p>
        <p>Every line has a source. Click one to see where a claim comes from.</p>
      </>
    ),
    day: 35,
    deal: null,
    highlight: 'brief',
  },
  {
    chapter: 'Monday morning',
    title: 'Where the calls disagree',
    body: (
      <>
        <p>
          The brief flags Brightwater. It jumped to commit the day after the call, with an upsize.
          The AI disagrees: only the champion is engaged, and that pattern sank four of last
          quarter’s slips.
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
    deal: null,
    highlight: 'callers',
  },
  {
    chapter: 'Monday morning',
    title: 'Can you trust it?',
    body: (
      <>
        <p>
          On the right, one numbered list of what needs Maya, and three health reads: progress,
          pipeline and data integrity. Each says what it’s built from.
        </p>
        <p>
          Stale commits show up as a count and an ask for RevOps, not as a list of deals for Maya to
          chase. They unblock people. They don’t do their data entry.
        </p>
      </>
    ),
    day: 35,
    deal: null,
    highlight: 'health',
    rail: true,
    tryIt:
      'Pick a question under Worth asking. Each answer lists its sources and what it can’t see.',
  },
  {
    chapter: 'Act on a deal',
    title: 'The road to Mar 31',
    body: (
      <>
        <p>
          A VP doesn’t run a quarter as a list of deals. They run it as a road: a lane per manager,
          deals spread out by when they close, the finish line on Mar 31 and Q2 already in view.
          Commit that’s gone quiet gets an amber ring, because it may be dead.
        </p>
        <p>
          The defining decision is what glows. Maya’s scarce resources are their time, their title,
          their pricing authority and their ability to unblock people. In week 11 three deals need
          one of those, worth about $1M. They’re numbered on the road and in the same order on the
          right. Everything else stays with their managers.
        </p>
      </>
    ),
    day: 71,
    deal: null,
    highlight: 'moves',
    decisions: 'clear',
    rail: true,
  },
  {
    chapter: 'Act on a deal',
    title: 'Shape the move, don’t just approve it',
    body: (
      <>
        <p>
          An approve button trains people to approve. So before anything goes out, Maya checks what
          the AI assumed. Each claim has a source, and the AI flags its own weak evidence: “budget
          is approved” only came from the champion.
        </p>
        <p>
          If they’re not sure, the move turns into a question for Marcus first. If they’re sure,
          they shapes it (who joins, what to ask), reads the draft that results, and leaves one line
          on why. It goes through Rosa, so Maya isn’t going around the manager.
        </p>
      </>
    ),
    day: 71,
    deal: null,
    move: 'brightwater',
    highlight: 'shape',
    tryIt: 'Mark each assumption, pick who joins, add a reason and send it.',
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
        <p>
          The record keeps how they shaped the move, too. Over a quarter, that teaches the team
          which moves actually work.
        </p>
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
          After quarter end, Maya has to explain what happened to their CRO. The home drafts it,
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
        A small team moves a quarter at a time. Here’s what ships in one quarter, what would change
        my mind, and what decides the next bet.
      </p>
    ),
    page: ReleasePage,
  },
  {
    chapter: 'How I’d lead it',
    title: 'How I’d lead the work',
    body: (
      <p>
        How I’d guide a designer, work with Product and Engineering, and settle disagreements. This
        project gave me a real example of each.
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
