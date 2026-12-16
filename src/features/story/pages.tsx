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
  [
    'Honest about gaps',
    'Say what the data can’t see, how sure it is, and who could fill the gap. Never guess silently.',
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
          So the home is a resource allocator, framed by the quarter as one arc. The six principles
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

const CHOICES: { label: string; tone: string; items: [string, string][] }[] = [
  {
    label: 'Keep',
    tone: 'text-up',
    items: [
      ['Cited AI reasoning', 'Every claim has a source a VP can open.'],
      ['Agents that ask first', '“Nothing sent until you approve” becomes check, shape, send.'],
      ['Rep and AI calls side by side', 'Now with a track record for each caller.'],
    ],
  },
  {
    label: 'Change',
    tone: 'text-ai',
    items: [
      ['Gap-to-quota gauge', 'A sentence about where the quarter lands, on a path.'],
      ['Opps to focus', 'Three moves only a VP can make, with the lift of each.'],
      ['An 11-day-old call prep', 'A brief every morning that cites every line.'],
    ],
  },
  {
    label: 'Add',
    tone: 'text-ink',
    items: [
      ['The quarter as one arc', 'Where it’s been, where it lands, what the moves add.'],
      ['A home that knows the phase', 'Reset, inspect, close, account.'],
      ['Decisions with memory', 'Why she acted, and whether it worked six days later.'],
    ],
  },
  {
    label: 'Move elsewhere',
    tone: 'text-ink-2',
    items: [
      ['Required pipeline and tasks', 'Stay on the rep home.'],
      ['Deal detail', 'One click away in the deal drawer.'],
      ['Coaching workbooks', 'Stay in Analytics, private to rep and manager.'],
    ],
  },
]

export function ChoicesPage() {
  return (
    <Page
      eyebrow="What changed from today"
      title="Keep what earns trust. Cut what a VP can’t act on."
    >
      <div className="grid gap-4 md:grid-cols-4">
        {CHOICES.map((c) => (
          <div key={c.label} className="rounded-2xl border border-line bg-surface p-4">
            <p className={`text-[12px] font-semibold tracking-[0.1em] uppercase ${c.tone}`}>
              {c.label}
            </p>
            <ul className="mt-3 space-y-3">
              {c.items.map(([t, d]) => (
                <li key={t}>
                  <span className="block text-[13px] font-semibold">{t}</span>
                  <span className="block text-[12.5px] leading-snug text-ink-2">{d}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl bg-night p-6 text-white">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-glow uppercase">
          The deliberate exclusion
        </p>
        <p className="mt-3 font-serif text-[22px] leading-snug">No rep activity leaderboard.</p>
        <p className="mt-3 text-[14px] leading-relaxed text-night-ink">
          Some leaders ask for one. A People.ai exec on G2 wanted rep activity stack-ranked on the
          main dashboard. But reps across Reddit and G2 describe activity tracking as surveillance,
          and it pushes them to log calls instead of buyer evidence. That makes the number worse,
          and the number is the whole point.
        </p>
        <p className="mt-3 flex gap-2 text-xs">
          <Pill tone="neutral">Observed</Pill>
          <span className="text-night-ink">G2 reviews and Reddit threads, Dec 2026</span>
        </p>
      </div>
      <p className="mt-4 text-[13px] text-ink-2">
        What comes first: where the quarter lands, then the moves. The brief explains them. Who’s
        calling what, and what changed, can wait until she has a minute.
      </p>
    </Page>
  )
}

const BETS = [
  {
    bet: 'A written brief earns more trust than a dashboard',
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
      title="One quarter. Trust first, then moves, then memory."
    >
      <ol className="grid gap-3 md:grid-cols-4">
        {[
          [
            'Weeks 1-3',
            'Read-only brief',
            'Brief, what changed and data health, for design-partner VPs. Cites every line.',
          ],
          [
            'Weeks 4-6',
            'Calls side by side',
            'Track records, private to each person and their manager.',
          ],
          [
            'Weeks 7-10',
            'Shaped moves',
            'Check, shape and give a reason. Nothing sends without the VP.',
          ],
          [
            'Weeks 11-13',
            'Closed loop',
            'Follow-ups, then the phase-aware home and the story upward.',
          ],
        ].map(([n, t, d]) => (
          <li key={n} className="rounded-2xl border border-line bg-surface p-4">
            <span className="text-[11px] font-semibold tracking-[0.1em] text-ai uppercase">
              {n}
            </span>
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
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-line bg-surface p-5">
          <h2 className="text-[15px] font-semibold">What it depends on</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-snug text-ink-2">
            <li>Email and calendar capture, so buyer contact is evidence, not rep data entry.</li>
            <li>Forecast call history by person, to build track records.</li>
            <li>
              The team rollup and a discount and approval matrix, to know what only a VP can do.
            </li>
            <li>Contract and redline status from legal tools, for the unblock moves.</li>
            <li>The release schedule from Product, for deals waiting on a feature.</li>
          </ul>
        </div>
        <div className="rounded-2xl bg-night p-5 text-white">
          <h2 className="text-[15px] font-semibold">Decide at quarter end</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] leading-snug text-night-ink">
            <li>Do VPs open it every morning without a reminder?</li>
            <li>Do reps answer a move within a day?</li>
            <li>Did the home beat the side spreadsheet on the number?</li>
          </ul>
          <p className="mt-3 text-[13px] text-white">
            Yes: next quarter is the manager’s version. No: fix trust before adding anything.
          </p>
        </div>
      </div>
    </Page>
  )
}

const LEAD = [
  [
    'Guiding a designer',
    'Frame the problem, not the screen. I’d hand over the evidence, the principles and the decision the user has to make, then critique against that decision, not my taste. Each designer owns a bet end to end, including how it gets tested.',
  ],
  [
    'Partnering with Product and Engineering',
    'Agree on the bets and what would change our minds before anyone designs. Bring Engineering in on day one, because trust in this home is a data problem first. Prototype in code so trade-offs are real, not hypothetical.',
  ],
  [
    'Settling disagreements',
    'Go back to the user’s decision and the evidence. Name the bet and the cheapest test that settles it. If we still disagree, the owner decides, we write down why, and we revisit when the data comes in.',
  ],
  [
    'Cutting scope',
    'Cut breadth, never trust. A read-only brief with a source on every line ships before any action. Actions without a reliable number just automate guessing.',
  ],
]

export function LeadershipPage() {
  return (
    <Page
      eyebrow="Leadership approach"
      title="Make the decisions visible, then let the team own them."
    >
      <div className="grid gap-4 md:grid-cols-2">
        {LEAD.map(([t, d]) => (
          <div key={t} className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-[15px] font-semibold">{t}</h2>
            <p className="mt-2 text-[14px] leading-relaxed text-ink-2">{d}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 rounded-2xl bg-night p-6 text-white">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-glow uppercase">
          A real example from this project
        </p>
        <p className="mt-3 font-serif text-[18px] leading-snug">
          My first build borrowed Aurasell’s own patterns. When I saw it live, I hated it: stale,
          hard to scan, nothing told me where to look.
        </p>
        <p className="mt-3 text-[14px] leading-relaxed text-night-ink">
          Instead of polishing it, I went back to the persona. That’s where “resource allocator”
          came from, and the home was rebuilt around it in a day. I’d want the same from a team:
          kill the darling quickly, and keep the record of why.
        </p>
      </div>
      <p className="mt-4 text-[13px] text-ink-2">
        Built with AI the way I’d want a team to: an AGENTS.md with written guardrails, small
        reviewed PRs, CI on every change, no self-merging, and a decision record for each turn.
      </p>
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
