import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Pill } from '../../components/ui'
import { useStore } from '../../state/store'

function Page({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string
  title: string
  children: ReactNode
}) {
  return (
    <div className="mx-auto max-w-[920px] px-10 py-12">
      <p className="text-[11px] font-semibold tracking-[0.14em] text-ai uppercase">{eyebrow}</p>
      <h1 className="mt-3 font-serif text-[38px] leading-[1.12] font-medium tracking-[-0.02em] text-ink">
        {title}
      </h1>
      <div className="mt-8">{children}</div>
    </div>
  )
}

function Finding({
  quote,
  theme,
  evidence = 'Observed',
}: {
  quote: string
  theme: string
  evidence?: 'Observed' | 'Hypothesis'
}) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[13px] font-semibold">{theme}</span>
        <Pill tone={evidence === 'Observed' ? 'neutral' : 'ai'}>{evidence}</Pill>
      </div>
      <p className="mt-3 font-serif text-[16px] leading-snug text-ink-2">“{quote}”</p>
    </div>
  )
}

export function ProblemPage() {
  return (
    <Page
      eyebrow="What the research says"
      title="Leaders don’t lack data. They lack a number they trust and a clear next move."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <Finding
          theme="The forecast call is a trust ritual"
          quote="Then forecast 50% of what they tell you."
        />
        <Finding
          theme="What changed is the top need"
          quote="All the data was technically there. We just didn’t catch the changes in time."
        />
        <Finding
          theme="The CRM loses to a spreadsheet"
          quote="Every month before our forecast review it’s the same ritual: pull the report, don’t trust it, spend half a day fixing it."
        />
        <Finding
          theme="The VP’s job is to unblock"
          quote="He wants to know if any deals need a big discount to close."
        />
      </div>
      <div className="mt-8 grid gap-6 rounded-2xl border border-line bg-surface p-6 md:grid-cols-[1fr_280px]">
        <div>
          <h2 className="text-[13px] font-semibold">Where Aurasell is today</h2>
          <p className="mt-2 text-[14px] leading-relaxed text-ink-2">
            The home is built for reps: a gap-to-quota gauge, required pipeline, opportunities to
            focus, and tasks. The leader pieces exist, but they’re spread across forecast, analytics
            and agents. The forecast call prep I saw was 11 days old. There’s no “what changed” and
            no freshness on the home.
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-ink-2">
            So this is a new surface for the VP, grounded in what Aurasell already does well: cited
            AI reasoning, agents that ask before acting, and a forecast with rep and AI calls side
            by side.
          </p>
        </div>
        <div aria-hidden className="grid grid-cols-2 gap-2 rounded-xl bg-canvas p-3">
          <div className="col-span-1 grid aspect-square place-items-center rounded-lg bg-surface">
            <div className="h-14 w-14 rounded-full border-[6px] border-line-2 border-t-caution" />
          </div>
          <div className="space-y-2 rounded-lg bg-surface p-2">
            <div className="h-2 w-3/4 rounded bg-line-2" />
            <div className="h-2 rounded bg-up/40" />
            <div className="h-2 w-1/2 rounded bg-line" />
          </div>
          <div className="col-span-2 grid grid-cols-2 gap-2">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-10 rounded-lg bg-surface p-2">
                <div className="h-1.5 w-2/3 rounded bg-line-2" />
                <div className="mt-2 h-1.5 w-full rounded bg-line" />
              </div>
            ))}
          </div>
          <p className="col-span-2 text-center text-[11px] text-ink-3">Today: tiles for a rep</p>
        </div>
      </div>
      <p className="mt-4 text-xs text-ink-3">
        Sources: Reddit threads in sales and RevOps communities, G2 reviews of nine revenue tools,
        and Aurasell’s public demo. Few direct VP and CRO voices, so the leader-side claims are
        labeled with care.
      </p>
    </Page>
  )
}

const PRINCIPLES = [
  ['Trajectory over snapshot', 'Show how the number got here, not just where it is today.'],
  [
    'Calibration, not judgment',
    'Score forecasts against what happened, so honesty earns credibility and optimism stops looking good.',
  ],
  ['Misses as signal', 'A slipped deal is something to learn from, not a mark against someone.'],
  ['Decisions with memory', 'When the VP acts, record why and what happened next.'],
  [
    'Proactive, not reactive',
    'Tell the VP what’s drifting before the forecast call, instead of waiting for them to dig.',
  ],
]

export function PrinciplesPage() {
  return (
    <Page eyebrow="The idea" title="A home that tells Maya where to spend herself.">
      <div className="mb-6 rounded-2xl bg-night p-6 text-white">
        <p className="text-[11px] font-semibold tracking-[0.12em] text-glow uppercase">
          The defining decision
        </p>
        <p className="mt-2 font-serif text-[22px] leading-snug">
          A VP doesn’t need the nitty gritty. She needs to know where her time, her title and her
          authority change an outcome, and where her people are stuck.
        </p>
        <p className="mt-3 text-[14px] leading-relaxed text-night-ink">
          So the home is a resource allocator, framed by the quarter as one arc. The five principles
          below keep it honest.
        </p>
      </div>
      <ol className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line">
        {PRINCIPLES.map(([t, d], i) => (
          <li key={t} className="grid grid-cols-[48px_1fr] items-baseline bg-surface px-6 py-5">
            <span className="num font-serif text-[22px] text-ai">{i + 1}</span>
            <span>
              <span className="block text-[15px] font-semibold">{t}</span>
              <span className="mt-1 block text-[14px] text-ink-2">{d}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-[14px] leading-relaxed text-ink-2">
        They pull against each other in places. Scoring calls can feel like surveillance, a home
        that speaks up can cry wolf, and a home that changes every phase can lose the VP’s bearings.
        Naming those tensions shaped the design: calls are scored privately first, small swings are
        held back, and the brief and the number never move.
      </p>
    </Page>
  )
}

const BETS = [
  {
    bet: 'A written brief earns more trust than a grid of tiles',
    test: 'Six to eight VPs, a week-6 session on their own data, brief only.',
    go: 'They act on a line without opening a report.',
    stop: 'They go back to their spreadsheet to check it.',
  },
  {
    bet: 'Calibration reads as a track record, not surveillance',
    test: 'Private track records for reps and managers in two design-partner teams, for one quarter.',
    go: 'Early pulls out of commit go up.',
    stop: 'Reps game the calls or managers ask to hide it.',
  },
  {
    bet: 'Shaping a move beats approving one',
    test: 'Moves with the check-and-shape step, compared against matched deals without a VP move.',
    go: 'Decided deals close or slip less, and VPs correct the AI on at least some moves.',
    stop: 'Reasons go unwritten, or the queue gets muted.',
  },
  {
    bet: 'A phase-aware home keeps the VP oriented',
    test: 'Usability sessions across the four phases, with the anchors fixed.',
    go: 'VPs find the number and the brief without hunting.',
    stop: 'They ask for the old layout back.',
  },
]

export function ReleasePage() {
  return (
    <Page
      eyebrow="Release and validation"
      title="Ship the trust first, then the actions, then the memory."
    >
      <ol className="grid gap-3 md:grid-cols-4">
        {[
          [
            '1',
            'Read-only brief',
            'Brief, what changed and data health, for design-partner VPs. Cites every line.',
          ],
          ['2', 'Calls side by side', 'Track records, private to each person and their manager.'],
          ['3', 'Decision queue', 'Agent drafts with approval, routed through managers.'],
          ['4', 'Closed loop', 'Follow-ups, then the phase-aware home and the story upward.'],
        ].map(([n, t, d]) => (
          <li key={n} className="rounded-2xl border border-line bg-surface p-4">
            <span className="num font-serif text-[22px] text-ai">{n}</span>
            <span className="mt-1 block text-[14px] font-semibold">{t}</span>
            <span className="mt-1 block text-[13px] leading-snug text-ink-2">{d}</span>
          </li>
        ))}
      </ol>
      <div className="mt-6 overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="grid grid-cols-[1.2fr_1.2fr_1fr_1fr] gap-4 bg-canvas px-5 py-2.5 text-[11px] font-semibold tracking-wide text-ink-3 uppercase">
          <span>Bet</span>
          <span>Test</span>
          <span>Keep going if</span>
          <span>Change course if</span>
        </div>
        {BETS.map((b) => (
          <div
            key={b.bet}
            className="grid grid-cols-[1.2fr_1.2fr_1fr_1fr] gap-4 border-t border-line px-5 py-3.5 text-[13px] leading-snug"
          >
            <span className="font-medium">{b.bet}</span>
            <span className="text-ink-2">{b.test}</span>
            <span className="text-up">{b.go}</span>
            <span className="text-down">{b.stop}</span>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[13px] text-ink-2">
        Guardrails to watch the whole way: rep data-entry time must not go up, notification mutes,
        and whether leaders still keep a side spreadsheet.
      </p>
    </Page>
  )
}

export function LeadershipPage() {
  return (
    <Page
      eyebrow="Leadership approach"
      title="Build with AI, in the open, with guardrails a team can trust."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {[
          [
            'Prototype in code, early',
            'This concept went from research to a working prototype in a few days. A team that can click a real build argues about the right things.',
          ],
          [
            'Guardrails written down',
            'An AGENTS.md sets what the AI may and may not do: small PRs, tests with logic, no self-merging, no real data. CI enforces the rest.',
          ],
          [
            'An honest record',
            'Every PR says what the AI drafted, what a person changed, and which guardrail caught something. Decisions get a short record.',
          ],
          [
            'Close to real users',
            'Research labeled observed or hypothesis, and a validation plan that says what would change our mind before we ship.',
          ],
        ].map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-[15px] font-semibold">{t}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{d}</p>
          </div>
        ))}
      </div>
    </Page>
  )
}

export function EndPage() {
  const setMode = useStore((s) => s.setMode)
  const setDay = useStore((s) => s.setDay)
  return (
    <Page
      eyebrow="That’s the concept"
      title="A number Maya can trust, and the few moves only she can make."
    >
      <div className="flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            setDay(35)
            setMode('explore')
          }}
          className="rounded-full bg-ink px-5 py-2.5 text-sm font-semibold text-white"
        >
          Explore it yourself
        </button>
        <button
          type="button"
          onClick={() => setMode('annotate')}
          className="rounded-full border border-line-2 bg-surface px-5 py-2.5 text-sm font-medium"
        >
          Turn on design notes
        </button>
        <Link
          to="/"
          className="rounded-full px-5 py-2.5 text-sm font-medium text-ink-2 hover:bg-line"
        >
          Back to the cover
        </Link>
      </div>
      <p className="mt-8 max-w-xl text-[14px] leading-relaxed text-ink-2">
        A walkthrough of how this was built, including the prompts, guardrails and decisions along
        the way, is coming next.
      </p>
    </Page>
  )
}
