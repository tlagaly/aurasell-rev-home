import { useEffect, useMemo, useState } from 'react'
import { decisionQueue } from '../../data/brief'
import { formatDay } from '../../data/calendar'
import { dealById } from '../../data/dataset'
import { firstName, managerOf } from '../../data/people'
import { Card, CardHeader, Kbd } from '../../components/ui'
import { cx, money } from '../../lib/format'
import { useStore } from '../../state/store'

const LEVER_VERB = {
  'exec-call': 'Exec call',
  discount: 'Approve price',
  legal: 'Unblock legal',
  intro: 'Make an intro',
}

/**
 * The few deals where the VP's weight changes the outcome, one step to act
 * (principle 4, decisions with memory). J and K move, Enter opens.
 */
export function DecisionQueueCard() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  const openDealId = useStore((s) => s.openDealId)
  const queue = useMemo(() => decisionQueue(day, decisions), [day, decisions])
  const [focus, setFocus] = useState(0)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (openDealId || (e.target as HTMLElement).closest('input, textarea')) return
      if (e.key === 'j') setFocus((f) => Math.min(queue.length - 1, f + 1))
      if (e.key === 'k') setFocus((f) => Math.max(0, f - 1))
      if (e.key === 'Enter' && queue[focus]) openDeal(queue[focus]!.deal.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [queue, focus, openDeal, openDealId])

  return (
    <Card note="queue">
      <CardHeader
        title="Only you can move these"
        meta={
          <span className="flex items-center gap-1">
            <Kbd>J</Kbd>
            <Kbd>K</Kbd> to move, <Kbd>Enter</Kbd> to open
          </span>
        }
      />
      {queue.length === 0 ? (
        <p className="px-5 pb-5 text-[13px] text-ink-2">
          Nothing needs your weight right now. Everything else is with your managers.
        </p>
      ) : (
        <ol className="px-2 pb-2">
          {queue.map(({ deal, snap }, i) => (
            <li key={deal.id}>
              <button
                type="button"
                onClick={() => openDeal(deal.id)}
                onFocus={() => setFocus(i)}
                className={cx(
                  'grid w-full grid-cols-[1fr_auto] items-center gap-4 rounded-xl px-3 py-3 text-left transition-colors duration-[var(--dur-fast)]',
                  focus === i ? 'bg-ai-wash/70' : 'hover:bg-canvas',
                )}
              >
                <span className="min-w-0">
                  <span className="flex items-baseline gap-2">
                    <span className="text-[14px] font-semibold">{deal.account}</span>
                    <span className="num text-[13px] text-ink-2">{money(snap!.amount)}</span>
                  </span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-ink-2">
                    {deal.hero!.lever!.why}
                  </span>
                  <span className="mt-1 block text-xs text-ink-3">
                    {firstName(deal.ownerId)} · {managerOf(deal.ownerId).name.split(' ')[0]}’s team
                    · closes {formatDay(snap!.closeDay)}
                  </span>
                </span>
                <span className="rounded-full bg-ink px-3 py-1.5 text-xs font-semibold whitespace-nowrap text-white">
                  {LEVER_VERB[deal.hero!.lever!.kind]}
                </span>
              </button>
            </li>
          ))}
        </ol>
      )}
    </Card>
  )
}

/** Decisions with memory: what the VP did, why, and whether it worked. */
export function OpenDecisionsCard() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  if (decisions.length === 0) return null
  return (
    <Card note="decisions">
      <CardHeader title="Your decisions" meta="Followed up automatically" />
      <ul className="px-2 pb-2">
        {decisions.map((d) => {
          const deal = dealById(d.dealId)!
          const ready = day >= d.day + 6
          return (
            <li key={d.dealId}>
              <button
                type="button"
                onClick={() => openDeal(d.dealId)}
                className="flex w-full gap-3 rounded-xl px-3 py-3 text-left transition-colors duration-[var(--dur-fast)] hover:bg-canvas"
              >
                <span
                  className={cx(
                    'mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px]',
                    ready ? 'bg-up text-white' : 'border border-line-2 text-ink-3',
                  )}
                >
                  {ready ? '✓' : ''}
                </span>
                <span className="min-w-0">
                  <span className="text-[13px] font-semibold">{deal.account}</span>
                  <span className="text-[13px] text-ink-2">
                    {' '}
                    · {deal.hero!.lever!.label.toLowerCase()} on {formatDay(d.day)}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-3">“{d.reason}”</span>
                  <span
                    className={cx(
                      'mt-1.5 block text-[13px] leading-snug',
                      ready ? 'text-ink' : 'text-ink-2',
                    )}
                  >
                    {ready ? deal.hero!.lever!.outcome : `Checking back ${formatDay(d.day + 6)}.`}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

export function CloseModule() {
  return (
    <div className="grid gap-5">
      <DecisionQueueCard />
      <OpenDecisionsCard />
    </div>
  )
}
