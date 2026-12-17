import { useState } from 'react'
import { formatDay } from '../../data/calendar'
import { dealById } from '../../data/dataset'
import { type Move } from '../../data/moves'
import { firstName, managerOf } from '../../data/people'
import { snapshot } from '../../data/replay'
import { cx } from '../../lib/format'
import { useStore } from '../../state/store'

type Check = 'right' | 'unsure' | 'wrong'

/**
 * Human in the loop, without a yes/no. Maya checks what the AI assumed, shapes the move
 * itself, reads the draft that results, and leaves one line on why. If they aren't sure of
 * the evidence, the move turns into a question for the rep instead.
 */
export function MoveWorkspace({ move }: { move: Move }) {
  const decide = useStore((s) => s.decide)
  const askFirst = useStore((s) => s.askFirst)
  const showToast = useStore((s) => s.showToast)
  const { deal, spec } = move
  const lever = deal.hero!.lever!
  const owner = deal.ownerId
  const mgr = managerOf(owner).name.split(' ')[0]!
  const [checks, setChecks] = useState<Record<string, Check>>({})
  const [fixes, setFixes] = useState<Record<string, string>>({})
  const [params, setParams] = useState<Record<string, string>>(() =>
    Object.fromEntries(spec.options.map((o) => [o.id, o.default])),
  )
  // The manager is always in, and sees the move before it goes out unless Maya says otherwise.
  const [hold, setHold] = useState(true)
  const rep = firstName(owner)
  const [edited, setEdited] = useState<string | null>(null)
  const [reason, setReason] = useState('')

  const suggested = spec.draft(params, { cc: mgr })
  const draft = edited ?? suggested
  const checked = spec.assumptions.filter((a) => checks[a.id]).length
  const allChecked = checked === spec.assumptions.length
  const unsure = spec.assumptions.filter((a) => checks[a.id] === 'unsure')
  const wrong = spec.assumptions.filter((a) => checks[a.id] === 'wrong')
  const ready = allChecked && reason.trim().length > 0
  const toName = spec.to.split(',')[0]!

  const shaped = [
    ...spec.options.map(
      (o) => `${o.label}: ${o.choices.find((c) => c.id === params[o.id])!.label}`,
    ),
    `Copied ${mgr} and ${rep}`,
    ...(hold ? [`Held for ${mgr}’s OK`] : []),
    ...wrong.map((a) => `Corrected “${a.claim}”${fixes[a.id] ? ` to “${fixes[a.id]}”` : ''}`),
    ...(edited ? ['Edited the draft'] : []),
  ]

  return (
    <div data-note="shape" className="@container border-t border-line bg-canvas/60 px-4 py-5">
      <div className="grid gap-6 @2xl:grid-cols-[1fr_1.15fr]">
        <div data-note="assumptions" className="min-w-0">
          <StepLabel n={1} done={allChecked}>
            Is this right?{' '}
            <span className="font-normal text-ink-3">
              {checked} of {spec.assumptions.length} checked
            </span>
          </StepLabel>
          <ul className="mt-3 grid gap-2.5">
            {spec.assumptions.map((a) => (
              <li key={a.id} className="rounded-xl border border-line bg-surface p-3">
                <p className="text-[14px] leading-snug text-ink">{a.claim}</p>
                <p className={cx('mt-1 text-xs', a.shaky ? 'text-caution' : 'text-ink-3')}>
                  {a.shaky ? 'Weak evidence: ' : 'Source: '}
                  {a.source}
                </p>
                <div
                  role="radiogroup"
                  aria-label={`Is this right? ${a.claim}`}
                  className="mt-2.5 flex flex-wrap gap-1.5"
                >
                  {(
                    [
                      ['right', 'Right'],
                      ['unsure', 'Not sure'],
                      ['wrong', 'Wrong'],
                    ] as const
                  ).map(([v, label]) => (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={checks[a.id] === v}
                      onClick={() => setChecks((c) => ({ ...c, [a.id]: v }))}
                      className={cx(
                        'rounded-full border px-3 py-1 text-xs font-semibold transition-colors duration-[var(--dur-fast)]',
                        checks[a.id] === v
                          ? v === 'right'
                            ? 'border-up bg-up-wash text-up'
                            : v === 'unsure'
                              ? 'border-caution bg-caution-wash text-caution'
                              : 'border-down bg-down-wash text-down'
                          : 'border-line-2 text-ink-2 hover:bg-canvas',
                      )}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                {checks[a.id] === 'wrong' ? (
                  <input
                    aria-label="What's actually true?"
                    placeholder="What’s actually true? One line."
                    value={fixes[a.id] ?? ''}
                    onChange={(e) => setFixes((f) => ({ ...f, [a.id]: e.target.value }))}
                    className="mt-2 w-full rounded-lg border border-line-2 bg-surface px-3 py-2 text-[13px] outline-none focus:border-ai"
                  />
                ) : null}
              </li>
            ))}
          </ul>
          <div className="mt-2.5 flex items-start justify-between gap-3 rounded-xl border border-dashed border-caution/50 bg-caution-wash/30 p-3">
            <p className="text-[13px] leading-snug text-ink-2">
              <span className="block text-[11px] font-semibold tracking-wide text-caution uppercase">
                What I can’t see
              </span>
              {spec.blindSpot.text}
            </p>
            <button
              type="button"
              onClick={() =>
                showToast(
                  `Asked ${mgr} to check with ${spec.blindSpot.who}. The answer will show up on this move.`,
                )
              }
              className="shrink-0 rounded-full border border-line-2 bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-canvas"
            >
              Ask {spec.blindSpot.who} via {mgr}
            </button>
          </div>
          {wrong.length ? (
            <p className="mt-3 text-[13px] text-ink-2">
              Corrections go on the deal. The move counts as less certain until the buyer confirms.
            </p>
          ) : null}
        </div>

        <div className="min-w-0">
          <StepLabel n={2} done={false}>
            Choose how
          </StepLabel>
          <div data-note="options" className="mt-3 grid gap-3">
            {spec.options.map((o) => (
              <fieldset key={o.id} className="min-w-0">
                <legend className="text-xs font-semibold text-ink-2">{o.label}</legend>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {o.choices.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      aria-pressed={params[o.id] === c.id}
                      onClick={() => {
                        setParams((p) => ({ ...p, [o.id]: c.id }))
                        setEdited(null)
                      }}
                      className={cx(
                        'rounded-lg border px-3 py-1.5 text-left text-[13px] transition-colors duration-[var(--dur-fast)]',
                        params[o.id] === c.id
                          ? 'border-ink bg-ink text-white'
                          : 'border-line-2 bg-surface text-ink hover:border-ink-3',
                      )}
                    >
                      <span className="font-semibold">{c.label}</span>
                      {c.note ? (
                        <span
                          className={cx(
                            'block text-[11px]',
                            params[o.id] === c.id ? 'text-white/70' : 'text-ink-3',
                          )}
                        >
                          {c.note}
                        </span>
                      ) : null}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
            <label className="flex items-center gap-2 text-[13px] text-ink-2">
              <input
                type="checkbox"
                checked={hold}
                onChange={(e) => setHold(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-ai)]"
              />
              Hold until {mgr} has seen it
            </label>
          </div>

          <div data-note="composer" className="mt-4 rounded-xl border border-line bg-surface p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-3">
              <span>
                To <b className="font-semibold text-ink">{spec.to}</b>
                {` · cc ${mgr} (manager), ${rep} (rep)`}
              </span>
              {edited ? (
                <button
                  type="button"
                  onClick={() => setEdited(null)}
                  className="text-ai hover:underline"
                >
                  Back to my draft
                </button>
              ) : (
                <span>Drafted by Aurasell AI. It follows your choices.</span>
              )}
            </div>
            <textarea
              aria-label="Message draft"
              value={draft}
              onChange={(e) => setEdited(e.target.value)}
              rows={6}
              className="mt-2 w-full resize-none bg-transparent text-[14px] leading-relaxed text-ink outline-none"
            />
          </div>

          <div data-note="reason" className="mt-3">
            <StepLabel n={3} done={reason.trim().length > 0}>
              Why it matters
            </StepLabel>
            <input
              aria-label="Reason, one line"
              placeholder={lever.hint}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-2 w-full rounded-lg border border-line-2 bg-surface px-3 py-2 text-[14px] outline-none focus:border-ai"
            />
            <p className="mt-1 text-xs text-ink-3">
              Saved with the deal. In six days you’ll see whether it worked.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            {unsure.length ? (
              <>
                <button
                  type="button"
                  onClick={() => askFirst(deal.id, firstName(owner))}
                  className="rounded-xl bg-ink px-4 py-2.5 text-[14px] font-semibold text-white"
                >
                  Ask {firstName(owner)} first
                </button>
                <button
                  type="button"
                  disabled={!ready}
                  onClick={() => decide({ dealId: deal.id, lever: lever.kind, reason, shaped })}
                  className="rounded-xl border border-line-2 bg-surface px-4 py-2.5 text-[14px] font-semibold text-ink disabled:opacity-40"
                >
                  Send anyway
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={!ready}
                onClick={() => decide({ dealId: deal.id, lever: lever.kind, reason, shaped })}
                className="rounded-xl bg-ink px-4 py-2.5 text-[14px] font-semibold text-white disabled:opacity-40"
              >
                {hold ? `Send to ${mgr} first` : `Send to ${toName}`}
              </button>
            )}
            <span className="text-xs text-ink-3">
              {!allChecked
                ? 'Check each assumption first.'
                : unsure.length
                  ? `I’ll ask: “${spec.checkFirst}”`
                  : !reason.trim()
                    ? 'Add a line on why.'
                    : 'Nothing sends until you press it.'}
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}

function StepLabel({ n, done, children }: { n: number; done: boolean; children: React.ReactNode }) {
  return (
    <p className="flex items-center gap-2 text-[13px] font-semibold text-ink">
      <span
        className={cx(
          'grid h-5 w-5 place-items-center rounded-full text-[11px]',
          done ? 'bg-up text-white' : 'bg-ai-wash text-ai-ink',
        )}
      >
        {done ? '✓' : n}
      </span>
      {children}
    </p>
  )
}

/** Decisions with memory: what they did, how they shaped it, and whether it worked. */
export function InMotion() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  if (decisions.length === 0) return null
  return (
    <div data-note="decisions" className="mt-2 border-t border-line pt-4">
      <h3 className="text-[11px] font-semibold tracking-[0.12em] text-ink-3 uppercase">
        In motion
      </h3>
      <ul className="mt-2 grid gap-2">
        {decisions.map((d) => {
          const deal = dealById(d.dealId)!
          const lever = deal.hero!.lever!
          const snap = snapshot(deal, day, decisions)
          const won = snap?.stage === 'Closed Won'
          const ready = day >= d.day + 6
          return (
            <li key={d.dealId}>
              <button
                type="button"
                onClick={() => openDeal(d.dealId)}
                className="-mx-2 flex w-[calc(100%+16px)] gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-white/5"
              >
                <span
                  className={cx(
                    'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px]',
                    ready || won ? 'bg-up text-white' : 'border border-line-2 text-ink-3',
                  )}
                >
                  {ready || won ? '✓' : ''}
                </span>
                <span className="min-w-0">
                  <span className="text-[14px] font-semibold">{deal.account}</span>
                  <span className="text-[13px] text-ink-2">
                    {' '}
                    · {lever.label.toLowerCase()} on {formatDay(d.day)}
                  </span>
                  <span className="mt-0.5 block text-xs text-ink-3">
                    “{d.reason}”{d.shaped?.length ? ` · ${d.shaped.join(' · ')}` : ''}
                  </span>
                  <span
                    className={cx('mt-1.5 block text-[13px]', ready ? 'text-ink' : 'text-ink-2')}
                  >
                    {ready ? lever.outcome : `Checking back ${formatDay(d.day + 6)}.`}
                  </span>
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
