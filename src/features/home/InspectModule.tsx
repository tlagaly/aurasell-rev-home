import { useMemo } from 'react'
import { formatDay, lastForecastCall } from '../../data/calendar'
import { changesBetween, snapshots, type ChangeKind } from '../../data/forecast'
import { firstName } from '../../data/people'
import { inQuarter } from '../../data/replay'
import { Card, CardHeader, Pill } from '../../components/ui'
import { money, signedMoney } from '../../lib/format'
import { useStore } from '../../state/store'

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
  const { shown, heldBack } = useMemo(
    () => changesBetween(since, day, decisions),
    [since, day, decisions],
  )

  return (
    <Card note="changes">
      <CardHeader
        title={`Since the ${formatDay(since)} forecast call`}
        meta={heldBack ? `${heldBack} small changes held back` : undefined}
      />
      {shown.length === 0 ? (
        <p className="px-5 pb-5 text-[13px] text-ink-2">
          Nothing material has moved since the call.
        </p>
      ) : (
        <ul className="px-2 pb-2">
          {shown.slice(0, 6).map((c) => (
            <li key={c.dealId}>
              <button
                type="button"
                onClick={() => openDeal(c.dealId)}
                className="grid w-full grid-cols-[96px_1fr_auto] items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-[var(--dur-fast)] hover:bg-canvas"
              >
                <Pill tone={c.impact > 0 ? 'up' : c.impact < 0 ? 'down' : 'neutral'}>
                  {KIND_LABEL[c.kind]}
                </Pill>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-medium">{c.account}</span>
                  <span className="block truncate text-xs text-ink-2">
                    {firstName(c.by)} · {formatDay(c.day)}
                    {c.detail.includes(': ')
                      ? ` · ${c.detail.split(': ').slice(1).join(': ')}`
                      : ''}
                  </span>
                </span>
                <span
                  className={`num text-[13px] font-semibold ${c.impact > 0 ? 'text-up' : c.impact < 0 ? 'text-down' : 'text-ink-3'}`}
                >
                  {c.impact ? signedMoney(c.impact) : '–'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

/** Where the rep's call and the AI's call disagree, biggest first (principle 2). */
export function DisagreeCard() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  const rows = useMemo(
    () =>
      snapshots(day, decisions)
        .filter(
          (s) =>
            s.isOpen &&
            inQuarter(s) &&
            s.calls.rep?.category === 'commit' &&
            s.calls.ai &&
            s.calls.ai.category !== 'commit',
        )
        .sort(
          (a, b) =>
            Number(Boolean(b.deal.hero)) - Number(Boolean(a.deal.hero)) || b.amount - a.amount,
        )
        .slice(0, 4),
    [day, decisions],
  )
  return (
    <Card note="disagree">
      <CardHeader title="Where the calls disagree" meta="Reps say commit. The AI doesn’t." />
      {rows.length === 0 ? (
        <p className="px-5 pb-5 text-[13px] text-ink-2">
          Reps and the AI agree on every commit deal.
        </p>
      ) : (
        <ul className="px-2 pb-2">
          {rows.map((s) => (
            <li key={s.deal.id}>
              <button
                type="button"
                onClick={() => openDeal(s.deal.id)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors duration-[var(--dur-fast)] hover:bg-canvas"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{s.deal.account}</span>
                  <span className="block truncate text-xs text-ink-2">
                    {s.calls.ai?.reason ??
                      `AI has it at ${s.calls.ai?.category === 'best' ? 'best case' : 'pipeline'}.`}
                  </span>
                </span>
                <span className="shrink-0 text-right text-xs text-ink-3">
                  <span className="num block text-[13px] font-semibold text-ink">
                    {money(s.amount)}
                  </span>
                  {firstName(s.deal.ownerId)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export function InspectModule() {
  return (
    <div className="grid gap-5">
      <ChangesCard />
      <DisagreeCard />
    </div>
  )
}
