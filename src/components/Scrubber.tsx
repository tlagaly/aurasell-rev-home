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
        <div className="text-[11px] font-medium tracking-wide text-ink-3 uppercase">
          {QUARTER_LABEL}
        </div>
        <div className="num text-xs font-semibold text-ink">
          {phase === 'account' ? 'Quarter closed' : `Week ${weekOf(day)}`} · {formatDay(day)}
        </div>
      </div>
      <div className="relative min-w-[280px] flex-1 pt-4 pb-1">
        {/* phase labels */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-4">
          {PHASES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() =>
                setDay(PHASE_START[p.id] + (p.id === 'inspect' ? 14 : p.id === 'close' ? 8 : 0))
              }
              className={cx(
                'pointer-events-auto absolute -translate-y-0.5 text-[10.5px] font-semibold tracking-wide uppercase transition-colors duration-[var(--dur-med)]',
                phase === p.id ? 'text-ai' : 'text-ink-3 hover:text-ink-2',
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
        {/*
          One segment per phase with a gap between, like the stage bar on Aurasell deals:
          each phase fills on its own as the quarter moves through it.
        */}
        <div className="relative h-2">
          {PHASES.map((p, i) => {
            const start = PHASE_START[p.id]
            const end = i < PHASES.length - 1 ? PHASE_START[PHASES[i + 1]!.id] : LAST_DAY
            const fill = Math.min(1, Math.max(0, (day - start) / (end - start)))
            return (
              <div
                key={p.id}
                className={cx(
                  'absolute inset-y-0 overflow-hidden rounded-full transition-colors duration-[var(--dur-med)]',
                  phase === p.id ? 'bg-ai/25' : 'bg-line',
                )}
                style={{
                  left: `calc(${pct(start)}% + ${i ? 3 : 0}px)`,
                  width: `calc(${pct(end - start)}% - ${i && i < PHASES.length - 1 ? 6 : 3}px)`,
                }}
              >
                <motion.div
                  className="h-full rounded-full bg-ai"
                  animate={{ width: `${fill * 100}%` }}
                  transition={{ type: 'spring', stiffness: 400, damping: 40 }}
                />
              </div>
            )
          })}
          <motion.div
            className="absolute top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ai bg-surface shadow-[var(--shadow-pop)]"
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
