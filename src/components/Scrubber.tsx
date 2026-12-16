import { motion } from 'motion/react'
import {
  LAST_DAY,
  PHASES,
  PHASE_START,
  QUARTER_LABEL,
  formatDay,
  phaseOf,
  weekOf,
} from '../data/calendar'
import { cx } from '../lib/format'
import { useStore } from '../state/store'

/**
 * The drum beat scrubber. Moves "today" across the quarter; the home reshapes to match.
 */
export function Scrubber() {
  const day = useStore((s) => s.day)
  const setDay = useStore((s) => s.setDay)
  const phase = phaseOf(day)
  const pct = (d: number) => (d / LAST_DAY) * 100

  return (
    <div data-note="scrubber" className="flex min-w-0 flex-1 items-center gap-4">
      <div className="hidden shrink-0 text-right leading-tight lg:block">
        <div className="text-[11px] font-semibold tracking-wide text-ink-2 uppercase">
          {QUARTER_LABEL}
        </div>
        <div className="num text-[13px] font-semibold text-ink">
          {phase === 'account' ? 'Quarter closed' : `Week ${weekOf(day)}`} · {formatDay(day)}
        </div>
      </div>
      <div className="relative min-w-[280px] flex-1 pt-7 pb-1">
        {/* phase labels */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-6">
          {PHASES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                setDay(PHASE_START[p.id] + (p.id === 'inspect' ? 14 : p.id === 'close' ? 8 : 0))
              }
              className={cx(
                'pointer-events-auto absolute rounded-full px-2 py-0.5 text-[12px] font-bold tracking-[0.08em] uppercase transition-colors duration-[var(--dur-med)]',
                phase === p.id
                  ? 'bg-ai text-white shadow-[var(--shadow-card)]'
                  : PHASE_START[p.id] < PHASE_START[phase]
                    ? 'text-ink-2 hover:text-ink'
                    : 'text-ink-3 hover:text-ink-2',
              )}
              // The last phase is short, so its label ends at the track's end instead of
              // spilling past it on narrow screens.
              style={
                p.id === PHASES[PHASES.length - 1]!.id
                  ? { right: 0 }
                  : { left: `${pct(PHASE_START[p.id])}%` }
              }
            >
              {p.label}
            </button>
          ))}
        </div>
        {/* track */}
        <div className="relative h-3 rounded-full bg-line-2/60">
          {PHASES.map((p, i) => {
            const start = PHASE_START[p.id]
            const end = i < PHASES.length - 1 ? PHASE_START[PHASES[i + 1]!.id] : LAST_DAY
            return (
              <div
                key={p.id}
                className={cx(
                  'absolute inset-y-0 border-r-[3px] border-surface transition-colors duration-[var(--dur-med)] last:border-r-0',
                  phase === p.id ? 'bg-ai/30' : '',
                  i === 0 && 'rounded-l-full',
                  i === PHASES.length - 1 && 'rounded-r-full',
                )}
                style={{ left: `${pct(start)}%`, width: `${pct(end - start)}%` }}
              />
            )
          })}
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-ai"
            animate={{ width: `${pct(day)}%` }}
            transition={{ type: 'spring', stiffness: 400, damping: 40 }}
          />
          <motion.div
            className="absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-ai bg-surface shadow-[var(--shadow-pop)]"
            animate={{ left: `${pct(day)}%` }}
            transition={{ type: 'spring', stiffness: 400, damping: 40 }}
          />
        </div>
        <input
          aria-label="Move through the quarter"
          type="range"
          min={0}
          max={LAST_DAY}
          value={day}
          onChange={(e) => setDay(Number(e.target.value))}
          className="absolute inset-x-0 bottom-0 h-6 w-full cursor-pointer opacity-0"
        />
      </div>
    </div>
  )
}
