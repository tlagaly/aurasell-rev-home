import { useMemo } from 'react'
import { formatDay, lastForecastCall } from '../../data/calendar'
import { changesBetween, commitOf, totals, type ChangeKind } from '../../data/forecast'
import { firstName } from '../../data/people'
import { Card, CardHeader } from '../../components/ui'
import { cx, money, signedMoney } from '../../lib/format'
import { useStore } from '../../state/store'
import { CompanyMark } from '../../components/Marks'

const KIND_LABEL: Record<ChangeKind, string> = {
  'into-commit': 'Into commit',
  'out-of-commit': 'Out of commit',
  'pull-in': 'Pulled in',
  slip: 'Slipped',
  won: 'Won',
  lost: 'Lost',
  resized: 'Resized',
  new: 'New',
}

export function ChangesCard() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  const since = lastForecastCall(day)
  const { shown: all, heldBack: small } = useMemo(
    () => changesBetween(since, day, decisions),
    [since, day, decisions],
  )
  // The six biggest changes get a bar; the rest fold into one line, so the card stays short.
  const shown = all.slice(0, 6)
  const heldBack = small + (all.length - shown.length)
  // The same total the brief quotes, so the list adds up to it.
  const delta = useMemo(
    () =>
      commitOf(totals(day, decisions), 'manager') - commitOf(totals(since, decisions), 'manager'),
    [since, day, decisions],
  )
  const rest = delta - shown.reduce((t, c) => t + c.impact, 0)
  const start = useMemo(() => commitOf(totals(since, decisions), 'manager'), [since, decisions])

  return (
    <Card note="changes">
      <CardHeader
        title={`Since the ${formatDay(since)} forecast call`}
        meta={`${all.length} changes that matter · ${signedMoney(delta)} to the managers’ commit`}
      />
      {shown.length === 0 ? (
        <p className="px-5 pb-5 text-[13px] text-ink-2">
          Nothing material has moved since the call.
        </p>
      ) : (
        <Bridge
          start={start}
          end={start + delta}
          since={since}
          steps={[
            ...shown.map((c) => ({
              id: c.dealId,
              label: c.account,
              kind: KIND_LABEL[c.kind],
              value: c.impact,
              title: `${KIND_LABEL[c.kind]} · ${firstName(c.by)} · ${formatDay(c.day)}${
                c.detail.includes(': ') ? ` · ${c.detail.split(': ').slice(1).join(': ')}` : ''
              }`,
            })),
            {
              id: 'rest',
              label: heldBack ? `${heldBack} smaller changes and other updates` : 'Other updates',
              kind: '',
              value: rest,
              title: 'Changes under $100K are held back unless they match a known pattern.',
            },
          ]}
          onOpen={openDeal}
        />
      )}
    </Card>
  )
}

/** Where the rep's call and the AI's call disagree, biggest first (principle 2). */
export function InspectModule() {
  return (
    <div className="grid gap-5">
      <ChangesCard />
    </div>
  )
}

interface Step {
  id: string
  label: string
  kind: string
  value: number
  title: string
}

/**
 * A bridge from the last call's commit to today's, one thin bar per change. It reads in one
 * pass: where the number started, what pushed it up or down, and where it is now. Each deal
 * opens on click; the reason sits in its tooltip.
 */
function Bridge({
  start,
  end,
  since,
  steps,
  onOpen,
}: {
  start: number
  end: number
  since: number
  steps: Step[]
  onOpen: (id: string) => void
}) {
  const rows = steps.map((s, i) => {
    const from = start + steps.slice(0, i).reduce((t, x) => t + x.value, 0)
    return { ...s, from, to: from + s.value }
  })
  const values = [start, end, ...rows.flatMap((r) => [r.from, r.to])]
  const span = Math.max(...values) - Math.min(...values) || 1
  const lo = Math.min(...values) - span * 0.35
  const hi = Math.max(...values) + span * 0.04
  const pct = (v: number) => ((v - lo) / (hi - lo)) * 100
  const bar = (a: number, b: number) => ({
    left: `${pct(Math.min(a, b))}%`,
    width: `${Math.max(0.6, Math.abs(pct(b) - pct(a)))}%`,
  })
  const row = 'grid grid-cols-[minmax(0,15rem)_minmax(0,1fr)_4.5rem] items-center gap-3 px-3'

  return (
    <div className="px-2 pt-1 pb-3 text-[12.5px]">
      <div className={cx(row, 'py-1 font-semibold')}>
        <span className="truncate">{formatDay(since)} call, managers’ commit</span>
        <span className="relative h-3.5">
          <span className="absolute inset-y-0 rounded-sm bg-ink/20" style={bar(lo, start)} />
        </span>
        <span className="num text-right">{money(start)}</span>
      </div>
      <ul>
        {rows.map((r) => {
          const tone = r.value > 0 ? 'up' : r.value < 0 ? 'down' : 'none'
          const inner = (
            <>
              <span className="min-w-0 truncate">
                {r.id !== 'rest' ? <CompanyMark name={r.label} size={14} /> : null} {r.label}
                {r.kind ? <span className="ml-1.5 text-ink-3">{r.kind.toLowerCase()}</span> : null}
              </span>
              <span className="relative h-3.5">
                <span
                  className={cx(
                    'absolute inset-y-0 rounded-sm',
                    tone === 'up' ? 'bg-up' : tone === 'down' ? 'bg-down' : 'bg-ink/15',
                  )}
                  style={bar(r.from, r.to)}
                />
              </span>
              <span
                className={cx(
                  'num text-right font-semibold',
                  tone === 'up' ? 'text-up' : tone === 'down' ? 'text-down' : 'text-ink-3',
                )}
              >
                {r.value ? signedMoney(r.value) : '–'}
              </span>
            </>
          )
          return (
            <li key={r.id}>
              {r.id === 'rest' ? (
                <div title={r.title} className={cx(row, 'py-1 text-ink-2')}>
                  {inner}
                </div>
              ) : (
                <button
                  type="button"
                  title={r.title}
                  onClick={() => onOpen(r.id)}
                  className={cx(
                    row,
                    'w-full rounded-md py-1 text-left transition-colors duration-[var(--dur-fast)] hover:bg-canvas',
                  )}
                >
                  {inner}
                </button>
              )}
            </li>
          )
        })}
      </ul>
      <div className={cx(row, 'mt-1 border-t border-line py-1.5 font-semibold')}>
        <span className="truncate">Today, as in the brief</span>
        <span className="relative h-3.5">
          <span className="absolute inset-y-0 rounded-sm bg-ink/60" style={bar(lo, end)} />
        </span>
        <span className="num text-right">{money(end)}</span>
      </div>
    </div>
  )
}
