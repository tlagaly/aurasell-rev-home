import { useMemo } from 'react'
import { LAST_QUARTER_SLIPS } from '../../data/calibration'
import { QUOTA } from '../../data/calendar'
import { coverage } from '../../data/forecast'
import { Card, CardHeader } from '../../components/ui'
import { money } from '../../lib/format'
import { useStore } from '../../state/store'

function CoverageBar({
  label,
  value,
  target,
  ratio,
  note,
}: {
  label: string
  value: number
  target: number
  ratio: number
  note: string
}) {
  const goal = 2.5
  const w = Math.min(100, (ratio / 3.5) * 100)
  const thin = ratio < goal
  return (
    <div>
      <div className="flex items-baseline justify-between text-[13px]">
        <span className="font-medium">{label}</span>
        <span className="num">
          <span className={thin ? 'font-semibold text-caution' : 'font-semibold text-up'}>
            {ratio.toFixed(1)}x
          </span>
          <span className="text-ink-3">
            {' '}
            · {money(value)} for {money(target)}
          </span>
        </span>
      </div>
      <div className="relative mt-2 h-2 rounded-full bg-canvas">
        <div
          className={`absolute inset-y-0 left-0 rounded-full ${thin ? 'bg-caution' : 'bg-up'}`}
          style={{ width: `${w}%` }}
        />
        <div
          className="absolute -top-1 h-4 w-px bg-ink-3"
          style={{ left: `${(goal / 3.5) * 100}%` }}
          title="2.5x target"
        />
      </div>
      <p className="mt-1.5 text-xs text-ink-3">{note}</p>
    </div>
  )
}

export function ResetModule() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const cov = useMemo(() => coverage(day, decisions), [day, decisions])
  return (
    <div className="grid gap-5">
      <Card note="coverage">
        <CardHeader title="Is there enough pipeline?" meta="2.5x is what past quarters needed" />
        <div className="grid gap-5 px-5 pt-1 pb-5">
          <CoverageBar
            label="This quarter"
            value={cov.thisQ}
            target={cov.remaining}
            ratio={cov.thisRatio}
            note="Open pipeline closing by Mar 31, against what's left to close."
          />
          <CoverageBar
            label="Next quarter"
            value={cov.nextQ}
            target={QUOTA}
            ratio={cov.nextQ / QUOTA}
            note="Early, so expect this to grow. Loud only if it's still thin by week 6."
          />
        </div>
      </Card>
      <Card note="lessons">
        <CardHeader title="What last quarter taught us" meta="Q4 FY26 slips, by cause" />
        <ul className="grid gap-px px-5 pb-5">
          {LAST_QUARTER_SLIPS.map((s) => (
            <li
              key={s.cause}
              className="flex items-start gap-4 border-t border-line py-3 first:border-t-0 first:pt-1"
            >
              <span className="num w-6 shrink-0 text-[22px] leading-none font-semibold text-ink">
                {s.count}
              </span>
              <span>
                <span className="block text-[13px] font-medium">{s.cause}</span>
                <span className="block text-xs text-ink-2">{s.note}</span>
              </span>
            </li>
          ))}
          <li className="pt-1 text-xs text-ink-3">
            Some slips had more than one cause. These patterns are what the home watches for this
            quarter.
          </li>
        </ul>
      </Card>
    </div>
  )
}
