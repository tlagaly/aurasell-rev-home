/**
 * Forecast math: totals per caller, trajectories over the quarter, and what changed
 * between two days. Everything is derived from the event logs.
 */
import { QUARTER_DAYS, QUOTA, lastForecastCall } from './calendar'
import { DEALS } from './dataset'
import { managerOf } from './people'
import { inQuarter, snapshot } from './replay'
import type { Caller, Category, Day, Deal, DealSnapshot, VpDecision } from './types'

export interface Totals {
  won: number
  commit: Record<Exclude<Caller, 'vp'>, number>
  best: Record<Exclude<Caller, 'vp'>, number>
  openPipeline: number
}

export function snapshots(
  day: Day,
  decisions: readonly VpDecision[] = [],
  deals: Deal[] = DEALS,
): DealSnapshot[] {
  const out: DealSnapshot[] = []
  for (const d of deals) {
    const s = snapshot(d, day, decisions)
    if (s) out.push(s)
  }
  return out
}

const PEOPLE_CALLERS = ['rep', 'manager', 'ai'] as const

/** Quarter totals for the whole org, or for one manager's team when `team` is a manager id. */
export function totals(day: Day, decisions: readonly VpDecision[] = [], team?: string): Totals {
  const t: Totals = {
    won: 0,
    commit: { rep: 0, manager: 0, ai: 0 },
    best: { rep: 0, manager: 0, ai: 0 },
    openPipeline: 0,
  }
  for (const s of snapshots(day, decisions)) {
    if (!inQuarter(s)) continue
    if (team && managerOf(s.deal.ownerId).id !== team) continue
    if (s.stage === 'Closed Won') {
      t.won += s.amount
      continue
    }
    if (!s.isOpen) continue
    t.openPipeline += s.amount
    for (const c of PEOPLE_CALLERS) {
      const cat = s.calls[c]?.category
      if (cat === 'commit') t.commit[c] += s.amount
      if (cat === 'commit' || cat === 'best') t.best[c] += s.amount
    }
  }
  return t
}

export function commitOf(t: Totals, c: Exclude<Caller, 'vp'>): number {
  return t.won + t.commit[c]
}

/**
 * The VP's own call, made each Thursday. Maya blends their managers' number with the AI's
 * and rounds to the nearest $50K. Between calls it holds.
 */
export function vpCallAt(day: Day, decisions: readonly VpDecision[] = []): number | null {
  if (day < 3) return null
  const callDay = lastForecastCall(day + 1)
  const t = totals(Math.min(callDay, QUARTER_DAYS), decisions)
  const blended = 0.55 * commitOf(t, 'manager') + 0.45 * commitOf(t, 'ai')
  return Math.round(blended / 50_000) * 50_000
}

export type SeriesKey = 'rep' | 'manager' | 'ai' | 'vp' | 'won'

export interface SeriesPoint {
  day: Day
  rep: number
  manager: number
  ai: number
  vp: number | null
  won: number
}

/** Day-by-day calls and closed won. With a team, Maya's own call (org-wide) is left out. */
export function trajectory(
  toDay: Day,
  decisions: readonly VpDecision[] = [],
  team?: string,
): SeriesPoint[] {
  const end = Math.min(toDay, QUARTER_DAYS)
  const pts: SeriesPoint[] = []
  for (let d = 0; d <= end; d++) {
    const t = totals(d, decisions, team)
    pts.push({
      day: d,
      rep: commitOf(t, 'rep'),
      manager: commitOf(t, 'manager'),
      ai: commitOf(t, 'ai'),
      vp: team ? null : vpCallAt(d, decisions),
      won: t.won,
    })
  }
  return pts
}

export const QUOTA_TARGET = QUOTA

// ---------- What changed ----------

export type ChangeKind =
  'into-commit' | 'out-of-commit' | 'pull-in' | 'slip' | 'won' | 'lost' | 'resized' | 'new'

export interface Change {
  dealId: string
  account: string
  kind: ChangeKind
  /** Effect on the managers' commit, in dollars. */
  impact: number
  by: string
  day: Day
  detail: string
  hero: boolean
}

const isCommit = (c?: Category) => c === 'commit' || c === 'won'

export function changesBetween(
  from: Day,
  to: Day,
  decisions: readonly VpDecision[] = [],
): { shown: Change[]; heldBack: number } {
  const out: Change[] = []
  for (const deal of DEALS) {
    const a = snapshot(deal, from, decisions)
    const b = snapshot(deal, to, decisions)
    if (!b) continue
    const hero = Boolean(deal.hero)
    const lastBy = (type: string) =>
      [...deal.events].reverse().find((e) => e.day > from && e.day <= to && e.type === type)
    if (!a) {
      if (inQuarter(b) && b.isOpen)
        out.push({
          dealId: deal.id,
          account: deal.account,
          kind: 'new',
          impact: 0,
          by: deal.ownerId,
          day: deal.events[0]!.day,
          detail: 'New this-quarter opportunity',
          hero,
        })
      continue
    }
    const aIn = inQuarter(a)
    const bIn = inQuarter(b)
    const aCommit = aIn && isCommit(a.calls.manager?.category)
    const bCommit = bIn && isCommit(b.calls.manager?.category)
    if (a.stage !== 'Closed Won' && b.stage === 'Closed Won' && bIn) {
      out.push({
        dealId: deal.id,
        account: deal.account,
        kind: 'won',
        impact: aCommit ? 0 : b.amount,
        by: deal.ownerId,
        day: lastBy('stage')?.day ?? to,
        detail: 'Closed won',
        hero,
      })
      continue
    }
    if (a.stage !== 'Closed Lost' && b.stage === 'Closed Lost') {
      out.push({
        dealId: deal.id,
        account: deal.account,
        kind: 'lost',
        impact: aCommit ? -a.amount : 0,
        by: deal.ownerId,
        day: lastBy('stage')?.day ?? to,
        detail: 'Closed lost',
        hero,
      })
      continue
    }
    if (aIn && !bIn) {
      out.push({
        dealId: deal.id,
        account: deal.account,
        kind: 'slip',
        impact: aCommit ? -a.amount : 0,
        by: lastBy('close')?.by ?? deal.ownerId,
        day: lastBy('close')?.day ?? to,
        detail: 'Close date moved to next quarter',
        hero,
      })
      continue
    }
    if (!aIn && bIn) {
      out.push({
        dealId: deal.id,
        account: deal.account,
        kind: 'pull-in',
        impact: bCommit ? b.amount : 0,
        by: lastBy('close')?.by ?? deal.ownerId,
        day: lastBy('close')?.day ?? to,
        detail: 'Pulled into this quarter',
        hero,
      })
      continue
    }
    if (!aCommit && bCommit) {
      const c = b.calls.manager!
      out.push({
        dealId: deal.id,
        account: deal.account,
        kind: 'into-commit',
        impact: b.amount,
        by: b.calls.rep?.by ?? c.by,
        day: b.calls.rep?.day ?? c.day,
        detail: `Moved to commit${b.calls.rep?.reason ? `: “${b.calls.rep.reason}”` : ''}`,
        hero,
      })
      continue
    }
    if (aCommit && !bCommit) {
      const c = b.calls.manager!
      out.push({
        dealId: deal.id,
        account: deal.account,
        kind: 'out-of-commit',
        impact: -a.amount,
        by: c.by,
        day: c.day,
        detail: `Moved out of commit${c.reason ? `: “${c.reason}”` : ''}`,
        hero,
      })
      continue
    }
    if (bCommit && a.amount !== b.amount) {
      out.push({
        dealId: deal.id,
        account: deal.account,
        kind: 'resized',
        impact: b.amount - a.amount,
        by: deal.ownerId,
        day: lastBy('amount')?.day ?? to,
        detail: `Amount changed`,
        hero,
      })
    }
  }
  // Hold back small swings so the page doesn't cry wolf (principle 1).
  const THRESHOLD = 100_000
  const shown = out
    .filter((c) => c.hero || Math.abs(c.impact) >= THRESHOLD)
    .sort((x, y) => Number(y.hero) - Number(x.hero) || Math.abs(y.impact) - Math.abs(x.impact))
  return { shown, heldBack: out.length - shown.length }
}

// ---------- Data health ----------

export interface HealthIssue {
  dealId: string
  account: string
  ownerId: string
  issue: string
  ageDays: number
}

/** Days since anyone other than the AI logged buyer activity on a deal. */
export function quietDays(deal: Deal, day: Day): number {
  const lastTouch = deal.events.reduce(
    (m, e) => (e.day <= day && e.type !== 'call' && e.by !== 'ai' ? Math.max(m, e.day) : m),
    -Infinity,
  )
  return day - Math.max(lastTouch, 0)
}

export function dataHealth(day: Day, decisions: readonly VpDecision[] = []): HealthIssue[] {
  const issues: HealthIssue[] = []
  for (const s of snapshots(day, decisions)) {
    if (!s.isOpen || !inQuarter(s)) continue
    if (s.closeDay < day)
      issues.push({
        dealId: s.deal.id,
        account: s.deal.account,
        ownerId: s.deal.ownerId,
        issue: 'Close date is in the past',
        ageDays: day - s.closeDay,
      })
    else if (s.calls.rep?.category === 'commit') {
      const quiet = quietDays(s.deal, day)
      if (quiet >= 30 && s.amount >= 100_000)
        issues.push({
          dealId: s.deal.id,
          account: s.deal.account,
          ownerId: s.deal.ownerId,
          issue: 'In commit with no buyer activity logged',
          ageDays: quiet,
        })
    }
  }
  return issues.sort((a, b) => b.ageDays - a.ageDays)
}

// ---------- Coverage ----------

export function coverage(day: Day, decisions: readonly VpDecision[] = []) {
  let thisQ = 0
  let nextQ = 0
  for (const s of snapshots(day, decisions)) {
    if (!s.isOpen) continue
    if (s.closeDay <= QUARTER_DAYS) thisQ += s.amount
    else if (s.closeDay <= QUARTER_DAYS + 91) nextQ += s.amount
  }
  const t = totals(day, decisions)
  const remaining = Math.max(0, QUOTA - t.won)
  return {
    thisQ,
    nextQ,
    remaining,
    thisRatio: remaining ? thisQ / remaining : 0,
    nextRatio: nextQ / QUOTA,
  }
}
