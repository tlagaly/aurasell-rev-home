import { useMemo } from 'react'
import { QUARTER_DAYS } from '../../data/calendar'
import { dataHealth } from '../../data/forecast'
import { firstName } from '../../data/people'
import { Card, CardHeader } from '../../components/ui'
import { useStore } from '../../state/store'

/** Data health next to the number, as exceptions with an owner and an age (principle 5). */
export function HealthCard() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  const issues = useMemo(() => dataHealth(Math.min(day, QUARTER_DAYS), decisions), [day, decisions])
  const top = issues.slice(0, 4)
  return (
    <Card note="health">
      <CardHeader
        title="Can you trust it?"
        meta={issues.length ? `${issues.length} exception${issues.length > 1 ? 's' : ''}` : 'Clean'}
      />
      {top.length === 0 ? (
        <p className="px-5 pb-4 text-[13px] text-ink-2">
          Every deal in the number has a current close date and recent buyer activity.
        </p>
      ) : (
        <ul className="px-2 pb-2">
          {top.map((i) => (
            <li key={i.dealId + i.issue}>
              <button
                type="button"
                onClick={() => openDeal(i.dealId)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] transition-colors duration-[var(--dur-fast)] hover:bg-canvas"
              >
                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-caution" />
                <span className="min-w-0 flex-1">
                  <span className="font-medium">{i.account}</span>
                  <span className="text-ink-2"> · {i.issue.toLowerCase()}</span>
                </span>
                <span className="shrink-0 text-xs text-ink-3">
                  {firstName(i.ownerId)} · {i.ageDays}d
                </span>
              </button>
            </li>
          ))}
          {issues.length > top.length && (
            <li className="px-3 pt-1 pb-2 text-xs text-ink-3">
              and {issues.length - top.length} more, already sent to their owners
            </li>
          )}
        </ul>
      )}
    </Card>
  )
}
