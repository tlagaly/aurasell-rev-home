import { useMemo } from 'react'
import { PHASES, QUARTER_DAYS, daysLeft, phaseOf, weekOf } from '../../data/calendar'
import { arcHeadline, landing } from '../../data/moves'
import { cx, money } from '../../lib/format'
import { useStore } from '../../state/store'
import { subline } from './ArcBand'
import { TodayBand } from './Ask'
import { Rail } from './Rail'

/** The switch between the full home and the focused view, styled like the app's own controls. */
export function FocusToggle({ onSky = false }: { onSky?: boolean }) {
  const focus = useStore((s) => s.focus)
  const setFocus = useStore((s) => s.setFocus)
  return (
    <button
      type="button"
      aria-pressed={focus}
      onClick={() => setFocus(!focus)}
      title={focus ? 'Back to the full home' : 'Just the number, the brief and what needs you'}
      className={cx(
        'flex shrink-0 items-center gap-2 rounded-lg border px-3 py-1.5 text-[13px] font-semibold transition-colors duration-[var(--dur-fast)]',
        onSky
          ? 'border-white/25 bg-white/10 text-white hover:bg-white/15'
          : 'border-night-line bg-white/[0.04] text-ink hover:border-ai/50',
      )}
    >
      <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden>
        {focus ? (
          <path
            d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        )}
      </svg>
      {focus ? 'Exit focus' : 'Focus'}
    </button>
  )
}

/**
 * The focused view, after the app's Focus Mode for call prep: a night sky behind bright
 * panels, and only what the VP needs to act. The number and what it means, the brief and
 * the questions worth asking, and the numbered list of what needs them. The arc, the road
 * and the calls are one click away in the full home.
 */
export function FocusView() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const phase = phaseOf(day)
  const after = day > QUARTER_DAYS
  const head = useMemo(() => arcHeadline(day, decisions), [day, decisions])
  const l = useMemo(() => landing(day, decisions), [day, decisions])
  const sub = useMemo(() => subline(phase, l, after), [phase, l, after])
  const { label, cue } = PHASES.find((p) => p.id === phase)!

  return (
    <div className="focus-sky min-h-full">
      <div className="mx-auto grid max-w-[1240px] gap-5 px-6 pt-6 pb-12 @4xl:px-8">
        <div className="flex items-center gap-3">
          <p className="text-[12px] text-white/70">
            <span className="font-semibold tracking-[0.12em] text-white uppercase">Focus</span>
            <span className="mx-2 text-white/40">·</span>
            {label}, {cue.toLowerCase()}
            <span className="mx-2 text-white/40">·</span>
            <span className="num">
              {after ? 'Quarter closed Mar 31' : `Week ${weekOf(day)} · ${daysLeft(day)} days left`}
            </span>
          </p>
          <span className="ml-auto" />
          <FocusToggle onSky />
        </div>

        <section
          data-note="number"
          aria-label="Where the quarter lands"
          className="surface-day flex flex-wrap items-end justify-between gap-x-10 gap-y-4 px-8 py-7"
        >
          <div className="min-w-0 max-w-[760px] flex-1">
            <h1 className="text-[clamp(24px,2.6cqw,32px)] leading-[1.15] font-semibold tracking-[-0.02em]">
              {head.before}
              <em className="text-ai not-italic">{head.emph}</em>
              {head.after}
            </h1>
            <p className="mt-2 text-[16px] leading-snug text-ink-2">{sub}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-semibold tracking-[0.12em] text-ink-3 uppercase">
              {after ? 'Closed won' : 'AI forecast, as it stands'}
            </p>
            <p className="num mt-1 text-[clamp(30px,3.4cqw,44px)] leading-none font-semibold tracking-[-0.02em]">
              {money(after ? l.won : l.asIs)}
            </p>
            <p className="num mt-1.5 text-xs text-ink-3">Plan {money(l.quota)}</p>
          </div>
        </section>

        <div className="grid grid-cols-1 items-start gap-5 @5xl:grid-cols-[minmax(0,1fr)_360px]">
          <div className="surface-day min-w-0 overflow-hidden pt-4">
            <TodayBand />
          </div>
          <div className="surface-day px-6 py-6">
            <Rail inline />
          </div>
        </div>
      </div>
    </div>
  )
}
