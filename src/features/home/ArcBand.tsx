import { useMemo } from 'react'
import { PHASES, QUARTER_DAYS, daysLeft, phaseOf, weekOf } from '../../data/calendar'
import { likelyRange } from '../../data/call'
import { arcHeadline, landing } from '../../data/moves'
import { money } from '../../lib/format'
import { useStore } from '../../state/store'
import { ArcChart } from './ArcChart'
import { FocusToggle } from './FocusView'

/** One line under the headline: what to do about it, in the order it matters. */
export function subline(
  phase: string,
  l: Readonly<ReturnType<typeof landing>>,
  after: boolean,
): string {
  const n = l.moves.length
  const moves =
    n === 1 ? 'one deal needs you' : `${['', '', 'two', 'three', 'four'][n] ?? n} deals need you`
  if (after) return 'The quarter is closed. Tell the story while it’s fresh.'
  if (phase === 'reset') return 'A fresh quarter. Check the pipeline before the first call.'
  if (n && l.quiet > l.lift) return `Find out what’s real in the quiet commit first. Then ${moves}.`
  if (n)
    return `Nothing is lost yet. ${moves[0]!.toUpperCase() + moves.slice(1)}, and they’re numbered on the right.`
  if (l.quiet > 0)
    return `Nothing needs you in a deal. The risk is ${money(l.quiet)} of commit gone quiet.`
  return 'Nothing needs you in a deal. Keep the managers honest on Thursday.'
}

/**
 * The frame of the home: the quarter as one arc. Where it's been, where it lands as it
 * stands, and where it lands if Maya makes their moves. Principle 1 (trajectory over
 * snapshot) and the drum beat, in one picture.
 */
export function ArcBand() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const phase = phaseOf(day)
  const head = useMemo(() => arcHeadline(day, decisions), [day, decisions])
  const l = useMemo(() => landing(day, decisions), [day, decisions])
  const call = useMemo(() => likelyRange(day, decisions), [day, decisions])
  const after = day > QUARTER_DAYS
  const sub = useMemo(() => subline(phase, l, after), [phase, l, after])
  const { label, cue } = PHASES.find((p) => p.id === phase)!

  return (
    <section
      data-note="arc"
      aria-label="The quarter so far"
      className="relative overflow-hidden bg-night text-ink"
      style={{
        backgroundImage:
          'radial-gradient(900px 420px at 82% 20%, rgb(106 76 224 / 0.28), transparent 70%)',
      }}
    >
      <div className="mx-auto max-w-[1320px] px-6 pt-5 pb-3 @4xl:px-8">
        <div className="flex items-center gap-3">
          <p data-note="phase" className="text-[12px] text-night-ink">
            <span className="font-semibold tracking-[0.12em] text-glow uppercase">{label}</span>
            <span className="mx-2 text-night-dim">·</span>
            {cue}
            <span className="mx-2 text-night-dim">·</span>
            <span className="num">
              {after ? 'Quarter closed Mar 31' : `Week ${weekOf(day)} · ${daysLeft(day)} days left`}
            </span>
          </p>
          <span className="ml-auto" />
          {/* The app's own Ask Aurasell, as it sits on every Aurasell page. */}
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('ask-input')
              el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
              el?.focus({ preventScroll: true })
            }}
            className="flex shrink-0 items-center gap-2 rounded-lg border border-ai/25 bg-ai-wash px-3 py-1.5 text-[13px] font-semibold text-ai-ink transition-colors duration-[var(--dur-fast)] hover:border-ai/50"
          >
            <AiWave /> Ask Aurasell
          </button>
          <FocusToggle />
        </div>

        <div className="mt-3 flex flex-wrap items-start justify-between gap-x-10 gap-y-3">
          <div className="min-w-0 max-w-[820px] flex-1">
            <h1 className="max-w-[760px] text-[clamp(24px,2.8cqw,34px)] leading-[1.15] font-semibold tracking-[-0.02em]">
              {head.before}
              <em className="text-glow not-italic underline decoration-ai-2/60 decoration-2 underline-offset-[6px]">
                {head.emph}
              </em>
              {head.after}
            </h1>
            <p className="mt-2 max-w-[680px] text-[16px] leading-snug text-night-ink">{sub}</p>
          </div>
          <div data-note="number" className="text-right">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-night-ink uppercase">
              {after ? 'Closed won' : 'AI forecast, as it stands'}
            </p>
            <p className="num mt-1 text-[clamp(30px,3.6cqw,46px)] leading-none font-semibold tracking-[-0.02em]">
              {money(after ? l.won : l.asIs)}
            </p>
            {after ? (
              <p className="mt-1.5 text-xs text-night-ink">Plan was {money(l.quota)}.</p>
            ) : (
              <p className="num mt-1.5 text-xs text-night-ink">
                {call.vp > 0 ? `Your call ${money(call.vp)} · ` : ''}Plan {money(l.quota)}
              </p>
            )}
          </div>
        </div>

        <ArcChart />
      </div>
    </section>
  )
}

/** Aurasell's waveform mark, in the AI gradient. */
export function AiWave() {
  return (
    <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
      <defs>
        <linearGradient id="aiwave" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6a4ce0" />
          <stop offset="0.55" stopColor="#c04fd8" />
          <stop offset="1" stopColor="#f08a4b" />
        </linearGradient>
      </defs>
      <path
        d="M2 7v2M4.5 5v6M7 3v10M9.5 5v6M12 6.5v3M14 7.5v1"
        stroke="url(#aiwave)"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
