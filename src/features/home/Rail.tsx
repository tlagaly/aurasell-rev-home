import { useMemo } from 'react'
import {
  PHASES,
  QUARTER_DAYS,
  formatDay,
  lastForecastCall,
  phaseOf,
  weekOf,
  type Phase,
} from '../../data/calendar'
import { MINDSET, quarterHealth, statusOf, type Status } from '../../data/health'
import { coverage, dataHealth, totals } from '../../data/forecast'
import { RESOURCE, landing, movesFor, unblocks } from '../../data/moves'
import { firstName, managerOf } from '../../data/people'
import { Q2_NEED, roadFor } from '../../data/road'
import { cx, money } from '../../lib/format'
import { useStore } from '../../state/store'
import { Avatar, CompanyMark } from '../../components/Marks'

/** With no move to make, the one place the phase says to look first. */
function lookFirst(phase: Phase, day: number): { text: string; note: string } | null {
  if (phase === 'reset') return { text: 'Is there enough pipeline for Q2?', note: 'coverage' }
  if (phase === 'inspect')
    return {
      text: `What changed since the ${formatDay(lastForecastCall(day))} call`,
      note: 'changes',
    }
  if (phase === 'account') return { text: 'Whose calls held up this quarter', note: 'calibration' }
  return null
}

/** Scrolls to a part of the home. From the focused view, it goes back to the full home first. */
const scrollToNote = (note: string) => {
  const go = () =>
    document
      .querySelector(`[data-note="${note}"]`)
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  const s = useStore.getState()
  if (!s.focus) return go()
  s.setFocus(false)
  requestAnimationFrame(() => requestAnimationFrame(go))
}

const listJoin = (xs: string[]) =>
  xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`

const TONE: Record<Status, { dot: string; text: string }> = {
  Healthy: { dot: 'bg-up', text: 'text-up' },
  Watch: { dot: 'bg-amber', text: 'text-caution' },
  'At risk': { dot: 'bg-down', text: 'text-down' },
}

/**
 * The right rail: what needs Maya, in order, and three plain health reads on the quarter.
 * Each read says what it's built from and what it can't see, so it's never a black-box score.
 * A move or an answer opens in this same spot; closing it brings the rail back.
 */
export function Rail({ inline = false }: { inline?: boolean }) {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const asked = useStore((s) => s.asked)
  const openMove = useStore((s) => s.openMove)
  const showToast = useStore((s) => s.showToast)
  const panelOpen = useStore((s) => Boolean(s.openMoveId || s.openAsk))
  const phase = phaseOf(day)
  const d = Math.min(day, QUARTER_DAYS)
  const after = day > QUARTER_DAYS

  const l = useMemo(() => landing(day, decisions), [day, decisions])
  const moves = useMemo(() => movesFor(day, decisions), [day, decisions])
  const lanes = useMemo(() => roadFor(day, decisions), [day, decisions])
  const people = useMemo(() => unblocks(day, decisions), [day, decisions])
  const cov = useMemo(() => coverage(d, decisions), [d, decisions])
  const health = useMemo(() => dataHealth(d, decisions), [d, decisions])
  const won = useMemo(() => totals(d, decisions).won, [d, decisions])

  const quietOwners = lanes.filter((x) => x.quiet > 0).map((x) => x.name)
  const showQuiet = l.quiet > 0 && !after
  const look = lookFirst(phase, day)

  // Progress: closed and the AI forecast against plan.
  const prog = after ? won / l.quota : l.asIs / l.quota
  const progStatus: Status = prog >= 1 ? 'Healthy' : prog >= 0.93 ? 'Watch' : 'At risk'

  // Pipeline: open this quarter against what's left to close, and Q2 pipeline against pace.
  const q2Have = lanes.reduce((s, x) => s + x.nextQ, 0)
  const q2Pace = Q2_NEED * lanes.length * Math.min(1, Math.max(d, 1) / QUARTER_DAYS)
  const q2Ratio = q2Pace ? q2Have / q2Pace : 0
  const covOk = after || cov.remaining === 0 || cov.thisRatio >= 1.5
  const pipeStatus: Status =
    covOk && q2Ratio >= 0.9
      ? 'Healthy'
      : q2Ratio >= 0.6 && (covOk || cov.thisRatio >= 1)
        ? 'Watch'
        : 'At risk'

  // Data integrity: commit that has gone quiet, and close dates already past.
  const past = health.filter((h) => h.issue.startsWith('Close date')).length
  const quietShare = l.asIs ? l.quiet / l.asIs : 0
  const dataStatus: Status =
    quietShare < 0.03 && past === 0 ? 'Healthy' : quietShare < 0.12 ? 'Watch' : 'At risk'

  // One right panel at a time: a move or an answer takes this spot, and closing it brings
  // the rail back.
  if (panelOpen && !inline) return null

  let n = 0
  return (
    <aside
      aria-label="Needs you and quarter health"
      className={
        inline
          ? 'text-ink'
          : 'surface-night hidden h-full w-[340px] shrink-0 overflow-y-auto border-l border-night-line bg-night text-ink lg:block'
      }
    >
      <div className={inline ? '' : 'px-5 pt-5 pb-8'}>
        <Pulse />

        <section data-note="start" role="region" aria-label="Needs you" className="mt-7">
          <h2 className="text-[11px] font-semibold tracking-[0.12em] text-glow uppercase">
            Needs you
          </h2>
          <ol className="mt-3 grid gap-2">
            {showQuiet ? (
              <Item n={++n} tone="caution" tag="First">
                <p className="font-semibold">
                  {money(l.quiet)} of commit has had no buyer reply in a month
                </p>
                <p className="mt-0.5 text-night-ink">Managers only, by Thursday.</p>
                <ActionLink
                  onClick={() =>
                    showToast(
                      `Asked ${listJoin(quietOwners)} which quiet commit is real, by Thursday. Answers will show on the road.`,
                    )
                  }
                >
                  Ask {listJoin(quietOwners.map((x) => x.split(' ')[0]!)) || 'the managers'}
                </ActionLink>
              </Item>
            ) : null}
            {moves.map((m, i) => (
              <Item key={m.deal.id} n={++n} tag={RESOURCE[m.resource].label}>
                <button
                  type="button"
                  onClick={() => openMove(m.deal.id)}
                  aria-label={`Move ${i + 1}: ${m.deal.account}`}
                  className="block w-full text-left"
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="flex min-w-0 items-center gap-1.5 font-semibold">
                      <CompanyMark name={m.deal.account} size={16} />
                      {m.deal.account}
                    </span>
                    {m.lift ? (
                      <span className="num shrink-0 text-[12px] font-semibold text-glow">
                        +{money(m.lift)}
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-0.5 block text-night-ink">
                    {m.spec.hook.charAt(0).toUpperCase() + m.spec.hook.slice(1)}.{' '}
                    <Avatar
                      id={managerOf(m.deal.ownerId).id}
                      size={16}
                      className="mr-1 align-[-0.25em]"
                    />
                    {firstName(managerOf(m.deal.ownerId).id)} sees it first.
                    {asked[m.deal.id] != null ? ' Waiting on the rep.' : ''}
                  </span>
                  <span className="mt-1 inline-block text-[12px] font-semibold text-glow">
                    Shape the move →
                  </span>
                </button>
              </Item>
            ))}
            {people.map((u) => {
              const coach = u.tag === 'Coaching'
              return (
                <Item key={u.id} n={++n} tag={u.tag}>
                  <p className="font-semibold">{u.title}</p>
                  <p className="mt-0.5 text-night-ink">{u.ask}.</p>
                  <ActionLink
                    onClick={() =>
                      showToast(
                        coach
                          ? `Offered ${u.who} time before Thursday. Nothing is booked until ${u.who} picks a slot.`
                          : `Asked ${u.who}. Their answer will show up here.`,
                      )
                    }
                  >
                    {u.action ?? `Ask ${u.who.split(' ')[0]}`}
                  </ActionLink>
                </Item>
              )
            })}
            {n === 0 && look ? (
              <Item n={++n} tag="Today">
                <p className="font-semibold">Nothing needs you in a deal.</p>
                <ActionLink onClick={() => scrollToNote(look.note)}>{look.text} →</ActionLink>
              </Item>
            ) : null}
          </ol>
        </section>

        <section data-note="health" aria-label="Behind the score" className="mt-7">
          <h2 className="text-[11px] font-semibold tracking-[0.12em] text-night-ink uppercase">
            Behind the score
          </h2>
          <div className="mt-3 grid gap-4">
            <Gauge
              label="Progress"
              status={progStatus}
              value={after ? money(won) : money(l.asIs)}
              sub={after ? `closed of ${money(l.quota)}` : `forecast of ${money(l.quota)} plan`}
              bars={[
                { v: won / l.quota, cls: 'bg-ink' },
                ...(after ? [] : [{ v: l.asIs / l.quota, cls: 'bg-ai/60' }]),
              ]}
              from={
                after
                  ? 'Closed won against plan.'
                  : `${money(won)} closed plus AI commit, against plan.`
              }
            />
            <Gauge
              label="Pipeline"
              status={pipeStatus}
              value={after ? money(q2Have) : `${cov.thisRatio.toFixed(1)}x`}
              sub={after ? 'open for Q2' : `coverage of the ${money(cov.remaining)} left`}
              bars={[{ v: Math.min(1, q2Ratio), cls: q2Ratio >= 0.9 ? 'bg-up' : 'bg-amber' }]}
              barLabel={`Q2 pipeline ${money(q2Have)}, ${q2Ratio >= 1 ? 'ahead of' : 'behind'} today’s pace`}
              from="Open deals closing by Mar 31 against what’s left; Q2 pipeline against 1.2x plan, built evenly."
            />
            <Gauge
              label="Data integrity"
              status={dataStatus}
              value={l.quiet ? money(l.quiet) : 'Clean'}
              sub={l.quiet ? 'of commit gone quiet' : 'commit has buyer activity'}
              bars={[{ v: Math.min(1, quietShare * 4), cls: 'bg-amber' }]}
              from={`Commit with no buyer reply in 30 days${past ? `, ${past} close date${past > 1 ? 's' : ''} already past` : ''}.`}
              blind="Can’t see calls or texts that never reach the CRM. Kai in RevOps can check."
            />
          </div>
        </section>
      </div>
    </aside>
  )
}

function Item({
  n,
  tag,
  tone,
  children,
}: {
  n: number
  tag?: string
  tone?: 'caution'
  children: React.ReactNode
}) {
  return (
    <li className="card-night px-3.5 py-3 text-[13px] leading-snug">
      {/* The number sits inline with the first line, so the copy runs to the card edge. */}
      <span
        className={cx(
          'float-left mt-px mr-2 grid h-[18px] w-[18px] place-items-center rounded-full text-[10.5px] font-bold text-night',
          tone === 'caution' ? 'bg-amber' : 'bg-glow',
        )}
        aria-hidden
      >
        {n}
      </span>
      {tag ? (
        <span className="mb-1 block pt-px text-[10.5px] font-semibold tracking-[0.08em] text-night-ink uppercase">
          {tag}
        </span>
      ) : null}
      <div className="min-w-0">{children}</div>
    </li>
  )
}

function ActionLink({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-1 text-[12px] font-semibold text-glow underline decoration-glow/40 underline-offset-2 hover:decoration-glow"
    >
      {children}
    </button>
  )
}

function Gauge({
  label,
  status,
  value,
  sub,
  bars,
  barLabel,
  from,
  blind,
}: {
  label: string
  status: Status
  value: string
  sub: string
  bars: { v: number; cls: string }[]
  barLabel?: string
  from: string
  blind?: string
}) {
  const t = TONE[status]
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-semibold">{label}</span>
        <span className={cx('flex items-center gap-1.5 text-[11.5px] font-semibold', t.text)}>
          <span className={cx('h-1.5 w-1.5 rounded-full', t.dot)} aria-hidden />
          {status}
        </span>
      </div>
      <p className="num mt-0.5 text-[13px]">
        <span className="text-[18px] font-semibold tracking-[-0.01em]">{value}</span>{' '}
        <span className="text-night-ink">{sub}</span>
      </p>
      <div className="relative mt-1.5 h-1.5 overflow-hidden rounded-full bg-ink/10" aria-hidden>
        {[...bars].reverse().map((b, i) => (
          <span
            key={i}
            className={cx('absolute inset-y-0 left-0 rounded-full', b.cls)}
            style={{ width: `${Math.max(2, Math.min(1, b.v) * 100)}%` }}
          />
        ))}
      </div>
      {barLabel ? <p className="mt-1 text-[11.5px] text-night-ink">{barLabel}</p> : null}
      <p className="mt-1 text-[11.5px] leading-snug text-night-ink">
        <span className="font-semibold text-ink-2">Built from:</span> {from}
        {blind ? <> {blind}</> : null}
      </p>
    </div>
  )
}

const STROKE: Record<Status, string> = {
  Healthy: 'var(--color-up)',
  Watch: 'var(--color-amber)',
  'At risk': 'var(--color-down)',
}

/**
 * The top of the rail: where the quarter's drum beat is, where the VP's head should be, and
 * one health score built from four parts that count differently in each phase.
 */
function Pulse() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const h = useMemo(() => quarterHealth(day, decisions), [day, decisions])
  const phase = phaseOf(day)
  const mind = MINDSET[phase]
  const after = day > QUARTER_DAYS
  const R = 30
  const C = 2 * Math.PI * R

  return (
    <section data-note="pulse" role="region" aria-label="Quarter health">
      {/* The drum beat: four phases, this one lit. */}
      <ol className="grid grid-cols-4 gap-1" aria-label="The quarter's drum beat">
        {PHASES.map((p) => {
          const on = p.id === phase
          return (
            <li key={p.id} aria-current={on ? 'step' : undefined}>
              <span
                className={cx(
                  'block h-1.5 rounded-full transition-colors duration-[var(--dur-med)]',
                  on ? 'bg-glow' : 'bg-ink/15',
                )}
              />
              <span
                className={cx(
                  'mt-1.5 block text-[10.5px] font-semibold tracking-[0.08em] uppercase',
                  on ? 'text-glow' : 'text-night-ink',
                )}
              >
                {p.label}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="mt-3 text-[17px] leading-snug font-semibold">{mind.head}</p>
      <p className="mt-0.5 text-[13px] leading-snug text-night-ink">
        {mind.line}{' '}
        <span className="num text-night-ink">
          {after ? 'Quarter closed.' : `Week ${weekOf(day)} of 13.`}
        </span>
      </p>

      <div className="card-night mt-4 flex items-center gap-4 px-4 py-3.5">
        <div className="relative h-[76px] w-[76px] shrink-0">
          <svg viewBox="0 0 76 76" className="h-full w-full -rotate-90" aria-hidden>
            <circle
              cx="38"
              cy="38"
              r={R}
              fill="none"
              stroke="currentColor"
              strokeOpacity="0.12"
              strokeWidth="7"
            />
            <circle
              cx="38"
              cy="38"
              r={R}
              fill="none"
              stroke={STROKE[h.status]}
              strokeWidth="7"
              strokeLinecap="round"
              strokeDasharray={`${(h.score / 100) * C} ${C}`}
              style={{ transition: 'stroke-dasharray var(--dur-slow) var(--ease-out-soft)' }}
            />
          </svg>
          <span className="num absolute inset-0 grid place-items-center text-[22px] font-semibold tracking-[-0.02em]">
            {h.score}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-[13px] font-semibold">
            <span className={cx('h-1.5 w-1.5 rounded-full', TONE[h.status].dot)} aria-hidden />
            <span className={TONE[h.status].text}>{h.status}</span>
            <span className="sr-only">, quarter health {h.score} of 100</span>
          </p>
          <ul className="mt-1.5 grid gap-1">
            {h.parts.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[62px_1fr_30px] items-center gap-2 text-[11.5px]"
              >
                <span className={p.weight >= 0.3 ? 'font-semibold text-ink' : 'text-night-ink'}>
                  {p.label}
                </span>
                <span className="relative h-1 overflow-hidden rounded-full bg-ink/10" aria-hidden>
                  <span
                    className={cx(
                      'absolute inset-y-0 left-0 rounded-full',
                      TONE[statusOf(p.score)].dot,
                    )}
                    style={{ width: `${Math.max(3, p.score)}%` }}
                  />
                </span>
                <span
                  className="num text-right text-night-ink"
                  title={`${p.label}: ${p.score} of 100`}
                >
                  {Math.round(p.weight * 100)}%
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-1.5 text-[11.5px] leading-snug text-night-ink">
        This week it leans on {h.leans.join(' and ')}. Percentages are how much each part counts.
      </p>
    </section>
  )
}
