import { useMemo } from 'react'
import { formatDay, lastForecastCall } from '../../data/calendar'
import { changesBetween, commitOf, snapshots, totals, type ChangeKind } from '../../data/forecast'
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
  // The same total the brief quotes, so the list adds up to it.
  const delta = useMemo(
    () =>
      commitOf(totals(day, decisions), 'manager') - commitOf(totals(since, decisions), 'manager'),
    [since, day, decisions],
  )
  const rest = delta - shown.reduce((t, c) => t + c.impact, 0)

  return (
    <Card note="changes">
      <CardHeader
        title={`Since the ${formatDay(since)} forecast call`}
        meta={`${shown.length} changes that matter · ${signedMoney(delta)} to the managers’ commit`}
      />
      {shown.length === 0 ? (
        <p className="px-5 pb-5 text-[13px] text-ink-2">
          Nothing material has moved since the call.
        </p>
      ) : (
        <ul className="px-2 pb-2">
          {shown.map((c) => (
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
          <li className="grid grid-cols-[96px_1fr_auto] items-center gap-3 border-t border-line px-3 pt-2.5 pb-1 text-xs text-ink-2">
            <span />
            <span>
              {heldBack
                ? `${heldBack} small changes held back, and other updates`
                : 'Other updates'}
            </span>
            <span className="num font-semibold">{rest ? signedMoney(rest) : '–'}</span>
          </li>
          <li className="grid grid-cols-[96px_1fr_auto] items-center gap-3 px-3 pt-1 pb-2.5 text-[13px] font-semibold">
            <span />
            <span>Total, as in the brief</span>
            <span className="num">{signedMoney(delta)}</span>
          </li>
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
