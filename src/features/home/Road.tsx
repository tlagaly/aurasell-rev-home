import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { QUARTER_DAYS, formatDay } from '../../data/calendar'
import { RESOURCE, movesFor, unblocks } from '../../data/moves'
import { firstName, managerOf } from '../../data/people'
import {
  layoutStops,
  roadFor,
  stopLabel,
  stopRadius,
  type Lane,
  type Placed,
  type Stop,
} from '../../data/road'
import { cx, money } from '../../lib/format'
import { useStore } from '../../state/store'
import { AskCard } from './AskCard'
import { MoveWorkspace } from './MoveWorkspace'

/** Share of the road's width that runs from today to Mar 31. The rest is the Q2 horizon. */
const FINISH = 0.86
const LANE_H = 112

function useWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [w, setW] = useState(900)
  useEffect(() => {
    if (!ref.current) return
    const ro = new ResizeObserver(([e]) => setW(Math.round(e!.contentRect.width)))
    ro.observe(ref.current)
    return () => ro.disconnect()
  }, [])
  return [ref, w] as const
}

/**
 * The home's main view: the rest of the quarter as a road to Mar 31, a lane per manager.
 * Deals sit where they'll close. Quiet ones are marked as maybe out of date. The few that
 * need Maya glow, and she shapes the move right there.
 */
export function Road() {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openMoveId = useStore((s) => s.openMoveId)
  const lanes = useMemo(() => roadFor(day, decisions), [day, decisions])
  const people = useMemo(() => unblocks(day, decisions), [day, decisions])
  const [ref, w] = useWidth<HTMLDivElement>()
  const span = Math.max(1, QUARTER_DAYS - day)
  // Slipped deals sit just past the finish line, in Q2.
  const pct = (d: number) =>
    d > QUARTER_DAYS ? FINISH + 0.055 : ((Math.min(d, QUARTER_DAYS) - day) / span) * FINISH
  const xOf = (d: number) => pct(d) * w
  const moves = useMemo(() => movesFor(day, decisions), [day, decisions])
  const lift = moves.reduce((s, m) => s + m.lift, 0)
  const open = moves.find((m) => m.deal.id === openMoveId) ?? null
  const ticks = useMemo(() => {
    const out: number[] = []
    const step = span > 30 ? 7 : span > 10 ? 4 : 2
    for (let d = day; d < QUARTER_DAYS - step / 2; d += step) out.push(d)
    return out
  }, [day, span])

  return (
    <section aria-label="The road to quarter end" className="bg-night pb-8 text-white">
      <div className="mx-auto max-w-[1320px] px-6 @4xl:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-t border-night-line pt-5">
          <div>
            <h2 className="font-serif text-[24px] leading-tight">The road to Mar 31</h2>
            <p className="mt-1 text-[13px] text-night-ink">
              {moves.length
                ? `A lane per manager. The numbered ${moves.length > 1 ? 'deals are' : 'deal is'} yours to move, worth ${money(lift)}. Everything else is the managers’.`
                : 'A lane per manager. Nothing needs you in a deal. Amber rings are commit that may be dead.'}
            </p>
          </div>
          <Legend />
        </div>

        <div
          data-note="moves"
          className="mt-4 grid grid-cols-[150px_1fr] gap-x-4 @4xl:grid-cols-[190px_1fr]"
        >
          <span />
          <div className="relative h-6 text-[11px] text-night-ink" aria-hidden>
            {ticks.map((d) => (
              <span
                key={d}
                className="absolute -translate-x-1/2 whitespace-nowrap"
                style={{ left: `${pct(d) * 100}%` }}
              >
                {d === day ? 'Today' : formatDay(d)}
              </span>
            ))}
            <span
              className="absolute -translate-x-1/2 font-bold tracking-[0.1em] text-glow"
              style={{ left: `${FINISH * 100}%` }}
            >
              MAR 31
            </span>
            <span className="absolute right-0">Q2</span>
          </div>

          {lanes.map((lane) => (
            <LaneRow
              key={lane.id}
              lane={lane}

              pct={pct}
              xOf={xOf}
              measure={lane.id === lanes[0]!.id ? ref : undefined}
              openId={openMoveId}
            />
          ))}
        </div>

        <AnimatePresence initial={false}>
          {open ? (
            <motion.div
              key={open.deal.id}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25, ease: [0.2, 0, 0, 1] }}
            >
              <MoveSheet moveId={open.deal.id} />
            </motion.div>
          ) : null}
        </AnimatePresence>

        {people.length ? (
          <div
            data-note="health"
            className="mt-5 flex flex-wrap items-start gap-x-8 gap-y-3 text-[13px]"
          >
            <span className="pt-1 text-[11px] font-semibold tracking-[0.12em] text-night-ink uppercase">
              Off the road
            </span>
            {people.map((u) => (
              <OffRoad key={u.id} tag={u.tag} title={u.title} ask={u.ask} who={u.who} />
            ))}
          </div>
        ) : null}

        <div className="mt-6">
          <AskCard dark />
        </div>
      </div>
    </section>
  )
}

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-night-ink">
      <li className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full bg-[#e9e6ff]" /> AI says commit
      </li>
      <li className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full border border-night-ink" /> Best case
      </li>
      <li className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full border-2 border-dashed border-[#f2b45a] shadow-[0_0_10px_rgb(242_180_90/0.6)]" />{' '}
        Commit with no buyer reply in a month: may be dead
      </li>
      <li className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full border border-dashed border-night-ink" /> Slipped to
        Q2
      </li>
      <li className="flex items-center gap-2">
        <span className="h-3 w-3 rounded-full border-2 border-glow bg-[#2a2350]" /> Needs Maya
      </li>
      <li>↑ ↓ moved since the last forecast call</li>
      <li className="text-night-ink">Where = close date · size = amount</li>
    </ul>
  )
}

function LaneRow({
  lane,
  pct,
  xOf,
  measure,
  openId,
}: {
  lane: Lane
  pct: (d: number) => number
  xOf: (d: number) => number
  measure?: React.RefObject<HTMLDivElement | null>
  openId: string | null
}) {
  const layout = layoutStops(
    lane.stops.filter((s) => s.kind !== 'slipped'),
    xOf,
    LANE_H,
  )
  return (
    <>
      <div className="flex flex-col justify-center" style={{ height: LANE_H }}>
        <span className="text-[17px] font-semibold">{lane.name}</span>
        <span className="text-xs text-night-ink">
          {money(lane.won)} won · {money(lane.onRoad)} to go
        </span>
        {lane.quiet > 0 ? (
          <span className="mt-0.5 text-xs font-medium text-[#f2c98a]">
            {money(lane.quiet)} of commit gone quiet
          </span>
        ) : null}
        <span className="mt-0.5 text-[11px] text-night-ink">{lane.calibration}</span>
      </div>
      <div ref={measure} className="relative" style={{ height: LANE_H }}>
        <div
          className="absolute inset-y-3 left-0 rounded-2xl bg-white/[0.035]"
          style={{ width: `${FINISH * 100}%` }}
          aria-hidden
        />
        <div
          className="absolute top-1/2 left-3 border-t border-dashed border-night-line"
          style={{ width: `calc(${FINISH * 100}% - 24px)` }}
          aria-hidden
        />
        <div
          className="absolute inset-y-0 w-1.5 bg-[repeating-linear-gradient(0deg,var(--color-glow)_0_4px,transparent_4px_8px)]"
          style={{ left: `${FINISH * 100}%` }}
          aria-hidden
        />
        <div
          className="absolute inset-y-3 right-0 flex flex-col justify-end rounded-r-2xl bg-gradient-to-r from-ai-2/15 to-transparent pb-1.5 pl-3 text-[11px] leading-tight text-night-ink"
          style={{ left: `calc(${FINISH * 100}% + 8px)` }}
        >
          Q2 pipeline <span className="num font-semibold text-white">{money(lane.nextQ)}</span>
        </div>
        <ul aria-label={`${lane.name}’s team`}>
          {lane.stops.map((s) => (
            <StopMark
              key={s.id}
              stop={s}
              left={pct(s.closeDay)}
              place={
                s.kind === 'slipped'
                  ? { track: -1, label: 'above' }
                  : (layout.get(s.id) ?? { track: 0, label: null })
              }
              open={openId === s.id}
            />
          ))}
        </ul>
      </div>
    </>
  )
}

function StopMark({
  stop,
  left,
  place,
  open,
}: {
  stop: Stop
  left: number
  place: Placed
  open: boolean
}) {
  const openDeal = useStore((s) => s.openDeal)
  const openMove = useStore((s) => s.openMove)
  const asked = useStore((s) => s.asked[stop.id])
  const r = stopRadius(stop)
  const top = LANE_H / 2 + place.track * 18
  const style = { left: `${left * 100}%`, top }

  if (stop.kind === 'move' && stop.move) {
    const verb = RESOURCE[stop.move.resource].label
    return (
      <li className="absolute z-10" style={style}>
        <span className="pointer-events-none absolute bottom-full left-1/2 mb-[22px] -translate-x-1/2 text-center whitespace-nowrap">
          <span className="block text-[12px] font-bold text-glow">{verb}</span>
          <span className="block text-[11.5px] text-white">{stop.account}</span>
          {asked != null ? (
            <span className="block text-[11px] text-[#f2c98a]">Waiting on {stop.rep}</span>
          ) : null}
        </span>
        <button
          type="button"
          aria-expanded={open}
          aria-label={`Shape this move: ${verb}, ${stop.account}, ${money(stop.amount)}${stop.rank ? `, number ${stop.rank}` : ''}`}
          onClick={() => openMove(open ? null : stop.id)}
          className={cx(
            'absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 bg-[#2a2350] text-[11px] font-bold text-white shadow-[0_0_24px_rgb(139_115_255/0.55)] transition-transform duration-[var(--dur-fast)] hover:scale-105',
            open ? 'border-white' : 'border-glow',
          )}
          style={{ width: r * 2, height: r * 2 }}
        >
          {money(stop.amount)}
          {stop.rank ? (
            <span
              aria-hidden
              className="absolute -top-1.5 -left-1.5 grid h-5 w-5 place-items-center rounded-full bg-glow text-[11px] font-bold text-night"
            >
              {stop.rank}
            </span>
          ) : null}
        </button>
      </li>
    )
  }

  const ring =
    stop.kind === 'commit'
      ? 'bg-[#e9e6ff] border-[#e9e6ff]'
      : stop.kind === 'quiet'
        ? 'border-2 border-dashed border-[#f2b45a] bg-[#f2b45a]/10 shadow-[0_0_16px_rgb(242_180_90/0.55)]'
        : stop.kind === 'slipped'
          ? 'border-dashed border-night-ink'
          : stop.kind === 'decided'
            ? 'border-up bg-up/30'
            : 'border-night-ink'
  return (
    <li className="absolute" style={style}>
      <button
        type="button"
        onClick={() => openDeal(stop.id)}
        aria-label={`${stop.account}, ${money(stop.amount)}, closes ${formatDay(stop.closeDay)}${stop.kind === 'quiet' ? ', in commit with no buyer reply in a month, may be dead' : ''}${stop.kind === 'slipped' ? ', slipped out of this quarter' : ''}${stop.moved ? `, moved ${stop.moved === 'up' ? 'up' : 'down'} since the last forecast call` : ''}${stop.kind === 'decided' ? ', you made a move' : ''}`}
        className={cx(
          'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-[1.5px] transition-transform duration-[var(--dur-fast)] hover:scale-110',
          ring,
        )}
        style={{ width: r * 2, height: r * 2 }}
        title={stop.account}
      />
      {place.label ? (
        <span
          className={cx(
            'pointer-events-none absolute left-0 -translate-x-1/2 text-[10.5px] whitespace-nowrap',
            place.label === 'below' ? '' : '-translate-y-full',
            stop.kind === 'quiet' ? 'text-[#f2c98a]' : 'text-night-ink',
          )}
          style={{ top: place.label === 'below' ? r + 2 : -r - 2 }}
          aria-hidden
        >
          {stopLabel(stop)}
        </span>
      ) : null}
    </li>
  )
}

function MoveSheet({ moveId }: { moveId: string }) {
  const day = useStore((s) => s.day)
  const decisions = useStore((s) => s.decisions)
  const openMove = useStore((s) => s.openMove)
  const openDeal = useStore((s) => s.openDeal)
  const move = movesFor(day, decisions).find((m) => m.deal.id === moveId)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    const main = el?.closest('main')
    if (!el || !main) return
    const top = el.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop
    main.scrollTo({ top: top - 120, behavior: 'smooth' })
  }, [moveId])
  if (!move) return null
  const lever = move.deal.hero!.lever!
  const owner = move.deal.ownerId
  return (
    <div
      ref={ref}
      className="mt-4 overflow-hidden rounded-[var(--radius-card)] bg-surface text-ink shadow-[var(--shadow-pop)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
        <div className="min-w-0">
          <p className="flex flex-wrap items-baseline gap-x-2.5">
            <span className="rounded-full bg-ai-wash px-2.5 py-0.5 text-[11px] font-semibold text-ai-ink">
              {RESOURCE[move.resource].label}
            </span>
            <button
              type="button"
              onClick={() => openDeal(move.deal.id)}
              className="text-[16px] font-semibold hover:underline"
            >
              {move.deal.account}
            </button>
            <span className="text-[13px] text-ink-3">
              {firstName(owner)}’s deal on {firstName(managerOf(owner).id)}’s team. Closes{' '}
              {formatDay(move.snap.closeDay)}.
            </span>
          </p>
          <p className="mt-1.5 text-[14px] text-ink-2">{lever.why}</p>
          <p className="mt-1 text-[12.5px] text-ink-3">{move.spec.lastTime}</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="num text-[18px] font-semibold">
            +{money(move.lift || move.snap.amount)}
          </span>
          <button
            type="button"
            onClick={() => openMove(null)}
            className="rounded-full bg-canvas px-3.5 py-1.5 text-[13px] font-semibold text-ink-2"
          >
            Close
          </button>
        </div>
      </div>
      <MoveWorkspace move={move} />
    </div>
  )
}

function OffRoad({
  tag,
  title,
  ask,
  who,
}: {
  tag: string
  title: string
  ask: string
  who: string
}) {
  const showToast = useStore((s) => s.showToast)
  return (
    <div className="flex max-w-[520px] items-start gap-3">
      <span
        className={cx(
          'mt-0.5 rounded-full px-2 py-0.5 text-[10.5px] font-semibold whitespace-nowrap',
          tag === 'Product' ? 'bg-ai-2/25 text-glow' : 'bg-[#f2b45a]/20 text-[#f2c98a]',
        )}
      >
        {tag}
      </span>
      <span className="min-w-0 leading-snug">
        <span className="font-semibold text-white">{title}.</span>{' '}
        <span className="text-night-ink">{ask}.</span>{' '}
        <button
          type="button"
          onClick={() => showToast(`Asked ${who}. Their answer will show up here.`)}
          className="font-semibold text-glow underline decoration-glow/40 underline-offset-2 hover:decoration-glow"
        >
          Ask {who.split(' ')[0]}
        </button>
      </span>
    </div>
  )
}
