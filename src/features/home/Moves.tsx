import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { formatDay } from '../../data/calendar'
import { dealById } from '../../data/dataset'
import { RESOURCE, movesFor, unblocks, type Move } from '../../data/moves'
import { firstName, managerOf } from '../../data/people'
import { snapshot } from '../../data/replay'
import { countWord, cx, money } from '../../lib/format'
import { useStore } from '../../state/store'

type Check = 'right' | 'unsure' | 'wrong'

/**
 * Where to spend yourself. The resource allocator: the few places Maya's time, title or
 * authority changes an outcome, and where her people are stuck. Her managers have the rest.
 */
export function MovesPanel() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const asked = useStore((s) => s.asked)
  const openMoveId = useStore((s) => s.openMoveId)
  const moves = useMemo(() => movesFor(day, decisions), [day, decisions])
  const people = useMemo(() => unblocks(day, decisions), [day, decisions])
  const lift = moves.reduce((s, m) => s + m.lift, 0)

  return (
    <section data-note="moves" aria-labelledby="moves-title" className="min-w-0">
      <header className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 px-1">
        <h2 id="moves-title" className="font-serif text-[26px] leading-tight tracking-[-0.01em]">
          Where to spend yourself
        </h2>
        <p className="text-[13px] text-ink-2">
          {moves.length
            ? `Only a VP can make ${moves.length > 1 ? 'these' : 'this one'}. Worth ${money(lift)} if ${moves.length > 1 ? 'they land' : 'it lands'}.`
            : 'Nothing needs a VP today. The managers have it.'}
        </p>
      </header>

      <ol className="mt-3 grid gap-3">
        {moves.map((m, i) => (
          <MoveRow
            key={m.deal.id}
            move={m}
            n={i + 1}
            open={openMoveId === m.deal.id}
            askedOn={asked[m.deal.id]}
          />
        ))}
      </ol>

      {people.length ? (
        <div className="mt-6">
          <h3 className="px-1 text-[13px] font-semibold text-ink">Help the team</h3>
          <ul className="mt-2 grid gap-2">
            {people.map((u) => (
              <li
                key={u.id}
                data-note="health"
                className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3"
              >
                <span
                  className={cx(
                    'rounded-full px-2.5 py-1 text-[11px] font-semibold whitespace-nowrap',
                    u.tag === 'Product' ? 'bg-ai-wash text-ai-ink' : 'bg-caution-wash text-caution',
                  )}
                >
                  {u.tag}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold">{u.title}</span>
                  <span className="block text-[13px] text-ink-2">
                    {u.tag === 'Product'
                      ? null
                      : u.managers.length > 2
                        ? `Spread across ${countWord(u.managers.length).toLowerCase()} teams`
                        : `On ${u.managers.join(' and ')}’s team${u.managers.length > 1 ? 's' : ''}`}
                    {u.tag === 'Product' ? '' : '. '}
                    {u.ask}.
                  </span>
                </span>
                <AskButton label={`Ask ${u.who.split(' ')[0]}`} who={u.who} />
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <InMotion />
    </section>
  )
}

function AskButton({ label, who }: { label: string; who: string }) {
  const showToast = useStore((s) => s.showToast)
  return (
    <button
      type="button"
      onClick={() => showToast(`Asked ${who}. Their answer will show up here.`)}
      className="rounded-full border border-line-2 px-3.5 py-1.5 text-[13px] font-semibold text-ink hover:bg-canvas"
    >
      {label}
    </button>
  )
}

function MoveRow({
  move,
  n,
  open,
  askedOn,
}: {
  move: Move
  n: number
  open: boolean
  askedOn?: number
}) {
  const openMove = useStore((s) => s.openMove)
  const openDeal = useStore((s) => s.openDeal)
  const { deal, snap, resource } = move
  const lever = deal.hero!.lever!
  const owner = deal.ownerId
  const ref = useRef<HTMLLIElement>(null)
  useEffect(() => {
    // Bring an opened move into view, vertically only (the story rail sits beside the home).
    const el = ref.current
    const main = el?.closest('main')
    if (!open || !el || !main) return
    const top = el.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop
    main.scrollTo({ top: top - 16, behavior: 'smooth' })
  }, [open])
  return (
    <li
      ref={ref}
      className={cx(
        'overflow-hidden rounded-[var(--radius-card)] bg-surface transition-shadow duration-[var(--dur-med)]',
        open
          ? 'ai-edge shadow-[var(--shadow-pop)]'
          : 'border border-line shadow-[var(--shadow-card)]',
      )}
    >
      <div className="grid grid-cols-[auto_1fr_auto] items-start gap-x-4 gap-y-2 px-4 py-4">
        <span className="font-serif text-[30px] leading-none text-ai">{n}</span>
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
            <span className="rounded-full bg-ai-wash px-2.5 py-0.5 text-[11px] font-semibold text-ai-ink">
              {RESOURCE[resource].label}
            </span>
            <button
              type="button"
              onClick={() => openDeal(deal.id)}
              className="text-[15px] font-semibold hover:underline"
            >
              {deal.account}
            </button>
            <span className="text-[13px] text-ink-3">
              {firstName(owner)}’s deal on {managerOf(owner).name.split(' ')[0]}’s team. Closes{' '}
              {formatDay(snap.closeDay)}.
            </span>
          </div>
          <p className="mt-1.5 text-[14px] leading-snug text-ink-2">{lever.why}</p>
          <p className="mt-1 text-[12.5px] text-ink-3">{move.spec.lastTime}</p>
          {askedOn != null ? (
            <p className="mt-1.5 text-[13px] text-caution">
              Waiting on {firstName(owner)} to confirm. Asked {formatDay(askedOn)}.
            </p>
          ) : null}
        </div>
        <div className="text-right">
          <p className="num text-[18px] font-semibold tracking-[-0.01em]">
            {move.lift ? `+${money(move.lift)}` : money(snap.amount)}
          </p>
          <button
            type="button"
            aria-expanded={open}
            onClick={() => openMove(open ? null : deal.id)}
            className={cx(
              'mt-2 rounded-full px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap',
              open ? 'bg-canvas text-ink-2' : 'bg-ink text-white',
            )}
          >
            {open ? 'Close' : 'Shape this move'}
          </button>
        </div>
      </div>
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            key="ws"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.2, 0, 0, 1] }}
          >
            <MoveWorkspace move={move} />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </li>
  )
}

/**
 * Human in the loop, without a yes/no. Maya checks what the AI assumed, shapes the move
 * itself, reads the draft that results, and leaves one line on why. If she isn't sure of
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
  const [viaManager, setViaManager] = useState(true)
  const [edited, setEdited] = useState<string | null>(null)
  const [reason, setReason] = useState('')

  const suggested = spec.draft(params, { cc: viaManager ? mgr : null })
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
    ...(viaManager ? [`Copied ${mgr}`] : []),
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
                showToast(`Asked ${spec.blindSpot.who}. Their answer will show up on this move.`)
              }
              className="shrink-0 rounded-full border border-line-2 bg-surface px-2.5 py-1 text-xs font-semibold text-ink hover:bg-canvas"
            >
              Ask {spec.blindSpot.who}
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
                checked={viaManager}
                onChange={(e) => {
                  setViaManager(e.target.checked)
                  setEdited(null)
                }}
                className="h-4 w-4 accent-[var(--color-ai)]"
              />
              Loop in {mgr}
            </label>
          </div>

          <div data-note="composer" className="mt-4 rounded-xl border border-line bg-surface p-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-ink-3">
              <span>
                To <b className="font-semibold text-ink">{spec.to}</b>
                {viaManager ? ` · cc ${mgr}` : ''}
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
                Send to {toName}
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

/** Decisions with memory: what she did, how she shaped it, and whether it worked. */
function InMotion() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openDeal = useStore((s) => s.openDeal)
  if (decisions.length === 0) return null
  return (
    <div data-note="decisions" className="mt-6">
      <h3 className="px-1 text-[13px] font-semibold text-ink">In motion</h3>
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
                className="flex w-full gap-3 rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3 text-left hover:border-line-2"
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
