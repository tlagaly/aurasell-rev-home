import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { QUARTER_DAYS, formatDay, phaseOf } from '../../data/calendar'
import { dealById } from '../../data/dataset'
import { CATEGORY_LABEL, describe } from '../../data/describe'
import { firstName, managerOf, person } from '../../data/people'
import { eventApplies, snapshot } from '../../data/replay'
import type { Category, Deal, VpDecision } from '../../data/types'
import { AiMark, Pill } from '../../components/ui'
import { cx, money } from '../../lib/format'
import { useStore } from '../../state/store'

const PATTERN_LABEL = {
  'single-threaded': 'Single-threaded',
  'gone-quiet': 'Gone quiet after a good call',
  procurement: 'Legal or procurement',
  'no-econ-buyer': 'No economic buyer',
} as const

function categoryTone(c?: Category): 'up' | 'down' | 'neutral' | 'caution' {
  if (c === 'commit' || c === 'won') return 'up'
  if (c === 'lost') return 'down'
  if (c === 'best') return 'caution'
  return 'neutral'
}

function Calls({ deal }: { deal: Deal }) {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const snap = snapshot(deal, day, decisions)
  if (!snap) return null
  const cols = [
    { label: firstName(deal.ownerId), role: 'Rep', call: snap.calls.rep },
    { label: firstName(managerOf(deal.ownerId).id), role: 'Manager', call: snap.calls.manager },
    { label: '', role: 'AI', call: snap.calls.ai },
  ]
  return (
    <div data-note="deal-calls" className="grid grid-cols-3 gap-2">
      {cols.map((c) => (
        <div
          key={c.role}
          className={cx(
            'rounded-xl border p-3',
            c.role === 'AI' ? 'border-ai/25 bg-ai-wash/60' : 'border-line bg-surface',
          )}
        >
          <div className="text-[11px] text-ink-3">
            {c.role}
            {c.label && (
              <>
                {' '}
                · <span className="font-medium text-ink-2">{c.label}</span>
              </>
            )}
          </div>
          <div className="mt-1.5">
            <Pill tone={categoryTone(c.call?.category)}>
              {c.call ? CATEGORY_LABEL[c.call.category] : 'No call'}
            </Pill>
          </div>
          {c.call?.reason && (
            <p className="mt-2 text-xs leading-snug text-ink-2">“{c.call.reason}”</p>
          )}
          {c.call && <p className="mt-1.5 text-[11px] text-ink-3">since {formatDay(c.call.day)}</p>}
        </div>
      ))}
    </div>
  )
}

function Composer({ deal, onDone }: { deal: Deal; onDone: () => void }) {
  const lever = deal.hero!.lever!
  const decide = useStore((s) => s.decide)
  const [draft, setDraft] = useState(lever.draft)
  const [reason, setReason] = useState('')
  const mgr = managerOf(deal.ownerId)
  const reasonRef = useRef<HTMLInputElement>(null)
  useEffect(() => reasonRef.current?.focus(), [])
  const approve = () => {
    decide({ dealId: deal.id, lever: lever.kind, reason: reason.trim() || lever.hint })
    onDone()
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.2, 0, 0, 1] }}
      className="ai-edge mt-3 bg-surface p-4"
      data-note="composer"
    >
      <div className="flex items-center gap-2 text-xs text-ai-ink">
        <AiMark />
        <span className="font-medium">Drafted by the deal agent</span>
        <span className="text-ink-3">· edit anything</span>
      </div>
      <label className="sr-only" htmlFor="draft">
        Draft
      </label>
      <textarea
        id="draft"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        rows={5}
        className="mt-2 w-full resize-none rounded-lg border border-line bg-canvas/60 p-3 text-[13px] leading-relaxed text-ink outline-none focus:border-ai/50"
      />
      <p className="mt-2 text-xs text-ink-2">
        Goes through {mgr.name.split(' ')[0]} ({mgr.team} manager), with {firstName(deal.ownerId)}{' '}
        copied. Nothing is sent until you approve.
      </p>
      <label htmlFor="reason" className="mt-4 block text-xs font-medium text-ink">
        Why?{' '}
        <span className="font-normal text-ink-3">
          One line, kept with the deal so the team can learn what works.
        </span>
      </label>
      <input
        id="reason"
        ref={reasonRef}
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && approve()}
        placeholder={lever.hint}
        className="mt-1.5 w-full rounded-lg border border-line px-3 py-2 text-[13px] outline-none placeholder:text-ink-3 focus:border-ai/50"
      />
      <div className="mt-4 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onDone}
          className="rounded-full px-4 py-2 text-[13px] font-medium text-ink-2 hover:bg-canvas"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={approve}
          className="rounded-full bg-ai px-5 py-2 text-[13px] font-semibold text-white shadow-[var(--shadow-card)] transition-transform duration-[var(--dur-fast)] hover:-translate-y-px"
        >
          Approve and send
        </button>
      </div>
    </motion.div>
  )
}

function Lever({ deal, decision }: { deal: Deal; decision?: VpDecision }) {
  const day = useStore((s) => s.day)
  const [composing, setComposing] = useState(false)
  const lever = deal.hero?.lever
  if (!lever) return null
  if (decision) {
    const ready = day >= decision.day + 6
    return (
      <section data-note="memory" className="rounded-xl border border-line bg-surface p-4">
        <h3 className="text-xs font-semibold tracking-wide text-ink-3 uppercase">Your decision</h3>
        <p className="mt-2 text-[13px]">
          <span className="font-medium">{lever.label}</span> on {formatDay(decision.day)}.
        </p>
        <p className="mt-1 text-[13px] text-ink-2">“{decision.reason}”</p>
        <div
          className={cx(
            'mt-3 rounded-lg p-3 text-[13px]',
            ready ? 'bg-up-wash text-ink' : 'bg-canvas text-ink-2',
          )}
        >
          {ready ? (
            <>
              <span className="font-semibold text-up">What happened · </span>
              {lever.outcome}
            </>
          ) : (
            <>I’ll check back on {formatDay(decision.day + 6)} and tell you whether it worked.</>
          )}
        </div>
      </section>
    )
  }
  return (
    <section data-note="lever" className="rounded-xl border border-ai/25 bg-ai-wash/50 p-4">
      <h3 className="text-xs font-semibold tracking-wide text-ai-ink uppercase">
        Where you can help
      </h3>
      <p className="mt-2 font-serif text-[16px] leading-snug text-ink">{lever.why}</p>
      {!composing ? (
        <button
          type="button"
          onClick={() => setComposing(true)}
          className="mt-3 rounded-full bg-ink px-4 py-2 text-[13px] font-semibold text-white transition-transform duration-[var(--dur-fast)] hover:-translate-y-px"
        >
          {lever.label}
        </button>
      ) : (
        <Composer deal={deal} onDone={() => setComposing(false)} />
      )}
    </section>
  )
}

function Body({ deal }: { deal: Deal }) {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const d = Math.min(day, QUARTER_DAYS + 12)
  const snap = snapshot(deal, d, decisions)
  const path = useMemo(
    () =>
      describe(
        deal.events.filter((e) => eventApplies(e, deal.id, decisions)),
        d,
      ),
    [deal, d, decisions],
  )
  if (!snap)
    return <p className="p-6 text-sm text-ink-2">This deal doesn’t exist yet on this day.</p>
  const owner = person(deal.ownerId)
  const mgr = managerOf(deal.ownerId)
  const decision = decisions.find((x) => x.dealId === deal.id)
  const showReasoning =
    deal.hero?.aiReasoning && snap.calls.ai?.category !== snap.calls.rep?.category
  const phase = phaseOf(day)

  return (
    <div className="space-y-5 p-6">
      <header>
        <div className="flex items-center gap-2 text-xs text-ink-3">
          <span>{deal.industry}</span>·<span>{snap.stage}</span>
          {deal.hero?.pattern && <Pill tone="caution">{PATTERN_LABEL[deal.hero.pattern]}</Pill>}
        </div>
        <h2 id="deal-title" className="mt-1.5 text-[22px] font-semibold tracking-[-0.015em]">
          {deal.account}
        </h2>
        <p className="text-[13px] text-ink-2">{deal.title}</p>
        <dl className="mt-4 grid grid-cols-3 gap-4 text-[13px]">
          <div>
            <dt className="text-[11px] text-ink-3">Amount</dt>
            <dd className="num text-[17px] font-semibold">{money(snap.amount)}</dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-3">Close date</dt>
            <dd className="num font-medium">
              {formatDay(snap.closeDay)}
              {snap.slips > 0 && (
                <span className="ml-1.5 text-xs text-down">moved {snap.slips}×</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-ink-3">Owner</dt>
            <dd className="font-medium">
              {owner.name.split(' ')[0]}{' '}
              <span className="font-normal text-ink-3">· {mgr.name.split(' ')[0]}’s team</span>
            </dd>
          </div>
        </dl>
        {deal.hero && (
          <p className="mt-4 font-serif text-[17px] leading-snug text-ink">{deal.hero.headline}</p>
        )}
      </header>

      {(phase === 'close' || decision) && <Lever deal={deal} decision={decision} />}

      <section>
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-ink-3 uppercase">The calls</h3>
        <Calls deal={deal} />
      </section>

      {showReasoning && (
        <section data-note="reasoning" className="rounded-xl bg-ai-wash/60 p-4">
          <h3 className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ai-ink uppercase">
            <AiMark /> Why the AI sees it differently
          </h3>
          <ul className="mt-2 space-y-1.5 text-[13px] leading-snug text-ink">
            {deal.hero!.aiReasoning!.map((r) => (
              <li key={r} className="flex gap-2">
                <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-ai" />
                {r}
              </li>
            ))}
          </ul>
        </section>
      )}

      <section data-note="path">
        <h3 className="mb-2 text-xs font-semibold tracking-wide text-ink-3 uppercase">
          How it got here
        </h3>
        <ol className="relative ml-1 border-l border-line">
          {path.map((p, i) => (
            <li key={i} className="relative pb-3 pl-4 text-[13px]">
              <span
                className={cx(
                  'absolute top-[6px] -left-[4px] h-[7px] w-[7px] rounded-full ring-2 ring-surface',
                  p.tone === 'up'
                    ? 'bg-up'
                    : p.tone === 'down'
                      ? 'bg-down'
                      : p.tone === 'ai'
                        ? 'bg-ai'
                        : 'bg-line-2',
                )}
              />
              <span className="num mr-2 text-xs text-ink-3">
                {p.day < 0 ? 'Before Q1' : formatDay(p.day)}
              </span>
              <span className={p.kind === 'buyer' ? 'text-ink' : 'text-ink-2'}>
                {p.kind === 'buyer' && <span className="font-medium text-ink">Buyer · </span>}
                {p.text}
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}

export function DealDrawer() {
  const id = useStore((s) => s.openDealId)
  const openDeal = useStore((s) => s.openDeal)
  // In story mode the scrim leaves the story rail clickable.
  const story = useStore((s) => s.mode === 'story')
  const deal = id ? dealById(id) : undefined
  return (
    <AnimatePresence>
      {deal && (
        <>
          <motion.div
            key="scrim"
            className={cx(
              'fixed inset-y-0 right-0 z-30 bg-nav/20',
              story ? 'left-[380px]' : 'left-0',
            )}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => openDeal(null)}
          />
          <motion.aside
            key="drawer"
            role="dialog"
            aria-modal={!story}
            aria-labelledby="deal-title"
            className="fixed inset-y-0 right-0 z-40 w-[560px] max-w-full overflow-y-auto border-l border-line bg-canvas shadow-[var(--shadow-pop)]"
            initial={{ x: 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 40, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 420, damping: 40 }}
          >
            <button
              type="button"
              onClick={() => openDeal(null)}
              aria-label="Close deal"
              autoFocus
              className="absolute top-4 right-4 grid h-8 w-8 place-items-center rounded-full text-ink-3 hover:bg-line hover:text-ink"
            >
              <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
                <path
                  d="M4 4l8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <Body key={deal.id} deal={deal} />
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}
