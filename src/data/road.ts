/**
 * The road: the rest of the quarter as a road to Mar 31, a lane per manager. Deals sit where
 * they're expected to close, sized by amount. Quiet deals are marked as possibly out of date,
 * and the moves that need Maya sit on the road where they block.
 */
import { MANAGER_RECORDS, avgMiss, callTrend, needsCoaching, type CallTrend } from './calibration'
import { QUARTER_DAYS, QUOTA, lastForecastCall } from './calendar'
import { changesBetween, dataHealth, snapshots } from './forecast'
import { movesFor, type Move } from './moves'
import { MANAGERS, firstName, managerOf } from './people'
import type { Day, DealSnapshot, VpDecision } from './types'

export type StopKind = 'move' | 'decided' | 'commit' | 'best' | 'quiet' | 'slipped'

export interface Stop {
  id: string
  account: string
  rep: string
  amount: number
  closeDay: Day
  kind: StopKind
  move?: Move
  /** The move's number in Start here, from 1. */
  rank?: number
  /** How it moved since the last forecast call, if it did. */
  moved?: 'up' | 'down'
  /** Short name for the road: the first word, or two when the first word repeats. */
  short?: string
  /** The rep calls it commit and the AI doesn't: where a VP's question is worth most. */
  disputed?: boolean
}

export interface Lane {
  id: string
  name: string
  won: number
  /** Open this quarter, as the AI sees it (commit and best case). */
  onRoad: number
  /** AI commit with no buyer activity in a month: the lane's biggest risk. */
  quiet: number
  nextQ: number
  /** Q2 pipeline against what this lane should carry into Apr 1, and where it should be today. */
  q2: { need: number; pace: number; status: 'ahead' | 'on pace' | 'behind' }
  /** How the manager's week-6 calls have landed, last four quarters. A coaching signal. */
  calls: { errors: number[]; avg: number; trend: CallTrend; coach: boolean }
  stops: Stop[]
}

/**
 * Pipeline each lane should carry into Apr 1: 1.2x its share of a flat $14M Q2 plan. In past
 * quarters that hit plan, about that much was already open on day one and the rest was made
 * in-quarter. Fictional benchmark.
 */
export const Q2_NEED = (QUOTA / MANAGERS.length) * 1.2

/** Where a lane's Q2 pipeline should be on a given day, building evenly toward Q2_NEED. */
export function q2Status(have: number, day: Day): Lane['q2'] {
  const pace = Q2_NEED * Math.min(1, Math.max(day, 1) / QUARTER_DAYS)
  const r = have / pace
  return { need: Q2_NEED, pace, status: r >= 1.15 ? 'ahead' : r >= 0.9 ? 'on pace' : 'behind' }
}

function callsFor(id: string): Lane['calls'] {
  const errors = MANAGER_RECORDS[id] ?? []
  return {
    errors,
    avg: avgMiss(errors),
    trend: callTrend(errors),
    coach: needsCoaching(errors),
  }
}

const disputed = (s: DealSnapshot) =>
  s.calls.rep?.category === 'commit' && !!s.calls.ai && s.calls.ai.category !== 'commit'

/** Most stops a lane shows. The rest roll into the lane total. */
const PER_LANE = 7

export function roadFor(day: Day, decisions: readonly VpDecision[]): Lane[] {
  const d = Math.min(day, QUARTER_DAYS)
  const snaps = snapshots(d, decisions)
  const health = dataHealth(d, decisions)
  const quiet = new Set(health.map((h) => h.dealId))
  // Same rule as the headline's quiet commit, so the lanes add up to it.
  const quietCommit = new Set(
    health.filter((h) => h.issue.startsWith('In commit')).map((h) => h.dealId),
  )
  const list = movesFor(day, decisions)
  const moves = new Map(list.map((m) => [m.deal.id, m]))
  const rankOf = new Map(list.map((m, i) => [m.deal.id, i + 1]))
  const decided = new Set(decisions.map((x) => x.dealId))

  const lanes: Lane[] = MANAGERS.map((m) => {
    const mine = snaps.filter((s) => managerOf(s.deal.ownerId).id === m.id)
    const won = mine
      .filter((s) => s.stage === 'Closed Won' && s.closeDay <= QUARTER_DAYS)
      .reduce((t, s) => t + s.amount, 0)
    const open = mine.filter((s) => s.isOpen && s.closeDay <= QUARTER_DAYS)
    const nextQ = mine
      .filter((s) => s.isOpen && s.closeDay > QUARTER_DAYS && s.closeDay <= QUARTER_DAYS + 91)
      .reduce((t, s) => t + s.amount, 0)
    const kindOf = (s: DealSnapshot): StopKind | null => {
      if (s.closeDay > QUARTER_DAYS) return 'slipped'
      if (moves.has(s.deal.id)) return 'move'
      if (decided.has(s.deal.id)) return 'decided'
      const ai = s.calls.ai?.category
      if (ai !== 'commit' && ai !== 'best') return disputed(s) ? 'best' : null
      if (quiet.has(s.deal.id)) return 'quiet'
      return ai
    }
    // Deals that slipped out of the quarter this quarter. They sit past the finish line so a
    // deal that disappears from the quarter doesn't disappear from the page.
    const slipped = mine
      .filter(
        (s) =>
          s.isOpen && s.slips > 0 && s.closeDay > QUARTER_DAYS && s.closeDay <= QUARTER_DAYS + 91,
      )
      .sort((a, b) => Number(!!b.deal.hero) - Number(!!a.deal.hero) || b.amount - a.amount)
      .slice(0, 1)
    // Moves first, then the deals the story talks about, then quiet commit, then by size.
    const weight = (x: { s: DealSnapshot; kind: StopKind }) =>
      (x.kind === 'move' ? 8 : 0) +
      (x.s.deal.hero ? 4 : 0) +
      (disputed(x.s) ? 3 : 0) +
      (x.kind === 'quiet' ? 2 : 0)
    const inQuarter = open
      .map((s) => ({ s, kind: kindOf(s) }))
      .filter((x): x is { s: DealSnapshot; kind: StopKind } => x.kind !== null)
      .sort((a, b) => weight(b) - weight(a) || b.s.amount - a.s.amount)
      .slice(0, PER_LANE)
    const stops = [...inQuarter, ...slipped.map((s) => ({ s, kind: 'slipped' as const }))].map(
      ({ s, kind }) => ({
        id: s.deal.id,
        account: s.deal.account,
        rep: firstName(s.deal.ownerId),
        amount: s.amount,
        closeDay: Math.max(day, s.closeDay),
        kind,
        move: moves.get(s.deal.id),
        rank: rankOf.get(s.deal.id),
        disputed: kind !== 'slipped' && disputed(s),
      }),
    )
    const onRoad = open
      .filter((s) => s.calls.ai?.category === 'commit' || s.calls.ai?.category === 'best')
      .reduce((t, s) => t + s.amount, 0)
    const quietSum = mine
      .filter((s) => quietCommit.has(s.deal.id))
      .reduce((t, s) => t + s.amount, 0)
    return {
      id: m.id,
      quiet: quietSum,
      name: m.name.split(' ')[0]!,
      won,
      onRoad,
      nextQ,
      q2: q2Status(nextQ, d),
      calls: callsFor(m.id),
      stops,
    }
  })
  // Different accounts can share a first word (Keystone Group, Keystone Systems). Where they
  // do, the road uses two words so they don't read as the same deal.
  const stops = lanes.flatMap((l) => l.stops)
  // Movement since the last forecast call, shown on the deal itself instead of in a list.
  const since = lastForecastCall(d)
  if (since < d) {
    const moved = new Map(
      changesBetween(since, d, decisions).shown.map((c) => [c.dealId, c.impact] as const),
    )
    for (const st of stops) {
      const m = moved.get(st.id)
      if (m) st.moved = m > 0 ? 'up' : 'down'
    }
  }
  const count = new Map<string, number>()
  for (const st of stops) {
    const w = st.account.split(' ')[0]!
    count.set(w, (count.get(w) ?? 0) + 1)
  }
  for (const st of stops) {
    const words = st.account.split(' ')
    if ((count.get(words[0]!) ?? 0) > 1 && words[1]) st.short = `${words[0]} ${words[1]}`
  }
  return lanes
}

/** Circle radius in px. Area tracks the amount; moves are at least big enough to tap. */
export function stopRadius(stop: Stop): number {
  const r = Math.max(7, Math.sqrt(stop.amount / 1000) * 0.95)
  return stop.kind === 'move' ? Math.max(22, r * 1.1) : r
}

/** The short label under or over a dot: first word of the account, plus a mark for state. */
export function stopLabel(stop: Stop): string {
  const word = stop.short ?? stop.account.split(' ')[0]!
  if (stop.kind === 'slipped') return `${word} slipped`
  const arrow = stop.moved === 'up' ? ' ↑' : stop.moved === 'down' ? ' ↓' : ''
  return word + arrow + (stop.kind === 'quiet' ? ' ?' : stop.kind === 'decided' ? ' ✓' : '')
}

export type Placed = { track: number; label: 'above' | 'below' | null }
type Rect = { x0: number; x1: number; y0: number; y1: number }

const hits = (a: Rect, b: Rect) => a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1

/**
 * Lay out one lane so nothing collides. Moves go first and take the middle of the road with
 * their label on top. Every other deal takes the first track (middle, above, below) where its
 * dot and a label both fit. If only the dot fits, the label is dropped; the name is still in
 * the dot's accessible label and on hover.
 */
export function layoutStops(
  stops: Stop[],
  xOf: (day: Day) => number,
  laneH = 112,
  spread = 18,
): Map<string, Placed> {
  const taken: Rect[] = []
  const dots: Rect[] = []
  const out = new Map<string, Placed>()
  const free = (r: Rect) => r.y0 >= -8 && r.y1 <= laneH + 8 && taken.every((t) => !hits(t, r))
  const order = [...stops].sort(
    (a, b) => Number(b.kind === 'move') - Number(a.kind === 'move') || b.amount - a.amount,
  )
  for (const s of order) {
    const x = xOf(s.closeDay)
    const r = stopRadius(s)
    const dotAt = (t: number): Rect => {
      const cy = laneH / 2 + t * spread
      return { x0: x - r - 3, x1: x + r + 3, y0: cy - r - 2, y1: cy + r + 2 }
    }
    if (s.kind === 'move') {
      const w = Math.max(s.move ? 13 : 0, s.account.length) * 7 + 10
      const dot = dotAt(0)
      dots.push(dot)
      taken.push(dot, { x0: x - w / 2, x1: x + w / 2, y0: dot.y0 - 32, y1: dot.y0 })
      out.set(s.id, { track: 0, label: 'above' })
      continue
    }
    const w = stopLabel(s).length * 6 + 8
    const labelAt = (dot: Rect, side: 'above' | 'below'): Rect =>
      side === 'above'
        ? { x0: x - w / 2, x1: x + w / 2, y0: dot.y0 - 14, y1: dot.y0 }
        : { x0: x - w / 2, x1: x + w / 2, y0: dot.y1, y1: dot.y1 + 14 }
    let placed: { t: number; dot: Rect; side: 'above' | 'below' | null } | null = null
    for (const t of [0, -1, 1, -2, 2]) {
      const dot = dotAt(t)
      if (!free(dot)) continue
      const sides = t > 0 ? (['below', 'above'] as const) : (['above', 'below'] as const)
      const side = Math.abs(t) > 1 ? null : (sides.find((sd) => free(labelAt(dot, sd))) ?? null)
      if (side) {
        placed = { t, dot, side }
        break
      }
      placed ??= { t, dot, side: null }
    }
    // Nowhere fits a dot clear of labels: settle for clear of other dots, then for anywhere.
    if (!placed) {
      const inLane = (r: Rect) => r.y0 >= -8 && r.y1 <= laneH + 8
      const t =
        ([0, -1, 1, -2, 2] as const).find(
          (k) => inLane(dotAt(k)) && dots.every((o) => !hits(o, dotAt(k))),
        ) ?? (out.size % 2 ? 1 : -1)
      placed = { t, dot: dotAt(t), side: null }
    }
    dots.push(placed.dot)
    taken.push(placed.dot)
    if (placed.side) taken.push(labelAt(placed.dot, placed.side))
    out.set(s.id, { track: placed.t, label: placed.side })
  }
  return out
}
