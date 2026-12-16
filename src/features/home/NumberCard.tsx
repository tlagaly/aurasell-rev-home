import { useMemo } from 'react'
import { PAST_QUARTERS, TRACK_RECORDS } from '../../data/calibration'
import { QUARTER_DAYS, phaseOf } from '../../data/calendar'
import { commitOf, totals, vpCallAt } from '../../data/forecast'
import { Card, CardHeader } from '../../components/ui'
import { cx, money } from '../../lib/format'
import { useStore } from '../../state/store'
import { SERIES } from './series'

function Track({ errors }: { errors: number[] }) {
  // How far each past week-6 call landed from the result, summarized in plain words.
  const avg = errors.reduce((a, b) => a + b, 0) / errors.length
  const worst = Math.max(...errors.map(Math.abs))
  const allHigh = errors.every((e) => e > 0)
  const text = allHigh
    ? `usually ${Math.round(avg * 100)}% high`
    : `usually within ${Math.round(worst * 100)}%`
  const tone = worst <= 0.05 ? 'text-up' : worst <= 0.1 ? 'text-caution' : 'text-down'
  return <span className={cx('text-xs font-medium whitespace-nowrap', tone)}>{text}</span>
}

export function NumberCard() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const d = Math.min(day, QUARTER_DAYS)
  const t = useMemo(() => totals(d, decisions), [d, decisions])
  const closed = phaseOf(day) === 'account'
  const vp = vpCallAt(day, decisions) ?? 0

  const callers = [
    { key: 'vp' as const, value: vp },
    { key: 'ai' as const, value: commitOf(t, 'ai') },
    { key: 'manager' as const, value: commitOf(t, 'manager') },
    { key: 'rep' as const, value: commitOf(t, 'rep') },
  ]

  return (
    <Card note="callers">
      <CardHeader
        title="Who’s calling what"
        meta={
          closed
            ? 'Final calls against the result'
            : 'Today’s commit, and how close each caller lands'
        }
      />
      <div className="mx-5 mb-4 overflow-hidden rounded-xl border border-line">
        <div className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 bg-canvas px-3 py-1.5 text-[11px] font-medium text-ink-3">
          <span>Caller</span>
          <span className="text-right">{closed ? 'Final' : 'Today'}</span>
          <span title={`Week-6 call vs result, ${PAST_QUARTERS[0]} to ${PAST_QUARTERS.at(-1)}`}>
            Track record
          </span>
        </div>
        {callers.map((c) => {
          const s = SERIES.find((x) => x.key === c.key)!
          const rec = TRACK_RECORDS.find((r) => r.caller === c.key)!
          return (
            <div
              key={c.key}
              className="group grid grid-cols-[1fr_auto_auto] items-center gap-x-4 border-t border-line px-3 py-2 text-[13px]"
            >
              <span className="flex items-center gap-2">
                <svg width="18" height="6" aria-hidden>
                  <line
                    x1="1"
                    x2="17"
                    y1="3"
                    y2="3"
                    stroke={s.color}
                    strokeWidth={s.width}
                    strokeDasharray={'dash' in s ? s.dash : undefined}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="font-medium">{s.label}</span>
                <span className="hidden truncate text-xs text-ink-3 group-hover:inline">
                  {rec.summary}
                </span>
              </span>
              <span className="num text-right font-medium">
                {money(c.value, { precise: true })}
              </span>
              <span className="flex justify-end" title={rec.summary}>
                <Track errors={rec.errors} />
              </span>
            </div>
          )
        })}
      </div>
    </Card>
  )
}
