/**
 * What the quarter chart draws, for the whole org or for one manager's team: the history of
 * each call, and where each one says the quarter lands on Mar 31.
 */
import { TRACK_RECORDS } from './calibration'
import { QUARTER_DAYS, QUOTA } from './calendar'
import { likelyRange } from './call'
import { dealById } from './dataset'
import { commitOf, dataHealth, snapshots, totals, trajectory } from './forecast'
import { landing } from './moves'
import { MANAGERS, managerOf } from './people'
import type { Day, VpDecision } from './types'

export interface ArcModel {
  pts: ReturnType<typeof trajectory>
  plan: number
  won: number
  /** Each call's own number for Mar 31, today. */
  ai: number
  manager: number
  rep: number
  vp: number | null
  /** Where the calls point once each is corrected by its track record. */
  lo: number
  hi: number
  /** AI commit with no buyer reply in a month. Counted in `ai`. */
  quiet: number
  /** What Maya's open moves would add. */
  lift: number
}

const r = (v: number) => Math.round(v / 1e5) * 1e5

export function arcModel(day: Day, decisions: readonly VpDecision[], team?: string): ArcModel {
  const d = Math.min(day, QUARTER_DAYS)
  const pts = trajectory(day, decisions, team)
  const t = totals(d, decisions, team)
  const base = {
    pts,
    won: t.won,
    manager: commitOf(t, 'manager'),
    rep: commitOf(t, 'rep'),
  }
  if (!team) {
    const l = landing(day, decisions)
    const c = likelyRange(day, decisions)
    return {
      ...base,
      plan: QUOTA,
      ai: l.asIs,
      vp: c.vp || null,
      lo: c.lo,
      hi: c.hi,
      quiet: l.quiet,
      lift: l.lift,
    }
  }
  const mine = (dealId: string) => managerOf(dealById(dealId)!.ownerId).id === team
  const ai = commitOf(t, 'ai')
  const usual = (['ai', 'manager', 'rep'] as const).map((k) => {
    const rec = TRACK_RECORDS.find((x) => x.caller === k)!
    const avg = rec.errors.reduce((x, y) => x + y, 0) / rec.errors.length
    return (k === 'ai' ? ai : base[k]) / (1 + avg)
  })
  const quietIds = new Set(
    dataHealth(d, decisions)
      .filter((h) => h.issue.startsWith('In commit') && mine(h.dealId))
      .map((h) => h.dealId),
  )
  const quiet = snapshots(d, decisions)
    .filter((s) => quietIds.has(s.deal.id))
    .reduce((sum, s) => sum + s.amount, 0)
  const lift = landing(day, decisions)
    .moves.filter((m) => mine(m.deal.id))
    .reduce((sum, m) => sum + m.lift, 0)
  return {
    ...base,
    plan: QUOTA / MANAGERS.length,
    ai: r(ai),
    vp: null,
    lo: r(Math.min(...usual)),
    hi: r(Math.max(...usual)),
    quiet,
    lift: r(lift),
  }
}
