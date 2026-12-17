import { useMemo } from 'react'
import { TRACK_RECORDS } from '../../data/calibration'
import { QUARTER_DAYS, QUOTA, phaseOf } from '../../data/calendar'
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

  // Where each caller usually lands, from their track record: today's call, corrected by
  // their average miss. The gap between the two dots is the picture of trust.
  const rows = callers.map((c) => {
    const rec = TRACK_RECORDS.find((r) => r.caller === c.key)!
    const avg = rec.errors.reduce((x, y) => x + y, 0) / rec.errors.length
    return { ...c, rec, usual: c.value / (1 + avg), s: SERIES.find((x) => x.key === c.key)! }
  })
  const usualLo = Math.min(...rows.map((r) => r.usual))
  const usualHi = Math.max(...rows.map((r) => r.usual))
  const all = [...rows.flatMap((r) => [r.value, r.usual]), QUOTA]
  const lo = Math.min(...all) * 0.985
  const hi = Math.max(...all) * 1.01
  const x = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`

  return (
    <Card note="callers">
      <CardHeader
        title="Who’s calling what"
        meta={
          closed
            ? 'Final calls against the result'
            : 'Today’s call, and where each usually lands · week-6 calls vs closed, last 4 quarters'
        }
      />
      <div className="px-5 pb-5">
        <div className="relative">
          <div
            className="absolute inset-y-0 border-l border-dashed border-ink-3/50"
            style={{ left: x(QUOTA) }}
            aria-hidden
          >
            <span className="absolute -top-0.5 right-1 text-[10.5px] whitespace-nowrap text-ink-3">
              Plan {money(QUOTA)}
            </span>
          </div>
          <ul className="grid gap-3 pt-6">
            {rows.map((r) => {
              const left = Math.min(r.value, r.usual)
              const right = Math.max(r.value, r.usual)
              return (
                <li
                  key={r.key}
                  className="grid grid-cols-[64px_1fr_auto] items-center gap-3"
                  title={r.rec.summary}
                >
                  <span className="text-[13px] font-medium">{r.s.label}</span>
                  <span className="relative h-7" aria-hidden>
                    <span className="absolute inset-x-0 top-1/2 h-px bg-line" />
                    <span
                      className="absolute top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-line-2"
                      style={{ left: x(left), width: `calc(${x(right)} - ${x(left)})` }}
                    />
                    <span
                      className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 bg-surface"
                      style={{ left: x(r.usual), borderColor: r.s.color }}
                    />
                    <span
                      className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
                      style={{ left: x(r.value), background: r.s.color }}
                    />
                  </span>
                  <span className="text-right leading-tight">
                    <span className="num block text-[13px] font-semibold">
                      {money(r.value, { precise: closed })}
                    </span>
                    <Track errors={r.rec.errors} />
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-ink-3">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-ink" />{' '}
            {closed ? 'Final call' : 'Today’s call'}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full border-2 border-ink bg-surface" /> Where they
            usually land
          </span>
          <span className="sr-only">
            {rows
              .map((r) => `${r.s.label}: ${money(r.value)}, usually lands near ${money(r.usual)}.`)
              .join(' ')}
          </span>
        </p>
        {closed ? null : (
          <p className="mt-4 border-t border-line pt-3 text-[13.5px] leading-snug font-medium text-ink">
            Corrected for track record, the four calls land between {money(usualLo)} and{' '}
            {money(usualHi)}.
          </p>
        )}
      </div>
    </Card>
  )
}
