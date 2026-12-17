/**
 * Quarter health: one score the VP can read at a glance, built from four parts they can
 * check. What counts most shifts with the drum beat, because what a VP should worry about
 * shifts too: pipeline at the start, trust in the number mid-quarter, landing it at the end,
 * and how honest the calls were once it's over. The weights are a fictional, stated model.
 */
import { QUARTER_DAYS, phaseOf, type Phase } from './calendar'
import { likelyRange } from './call'
import { coverage, dataHealth, totals } from './forecast'
import { landing } from './moves'
import { Q2_NEED, roadFor } from './road'
import type { Day, VpDecision } from './types'

export type Status = 'Healthy' | 'Watch' | 'At risk'
export type PartId = 'progress' | 'pipeline' | 'data' | 'calls'

export const PART_LABEL: Record<PartId, string> = {
  progress: 'Progress',
  pipeline: 'Pipeline',
  data: 'Data',
  calls: 'Calls',
}

/** How much each part counts in each phase. Each row adds to 1. */
export const WEIGHTS: Record<Phase, Record<PartId, number>> = {
  reset: { pipeline: 0.45, data: 0.2, calls: 0.2, progress: 0.15 },
  inspect: { data: 0.35, calls: 0.3, pipeline: 0.2, progress: 0.15 },
  close: { progress: 0.5, data: 0.2, calls: 0.2, pipeline: 0.1 },
  account: { calls: 0.35, pipeline: 0.35, progress: 0.2, data: 0.1 },
}

/** Where the VP's head should be in each phase: one short line each. */
export const MINDSET: Record<Phase, { head: string; line: string }> = {
  reset: {
    head: 'Build the base.',
    line: 'Learn from last quarter and refill the pipeline before the first call.',
  },
  inspect: {
    head: 'Trust the number.',
    line: 'Find what changed and where the managers need help.',
  },
  close: {
    head: 'Spend yourself.',
    line: 'Step into the few deals only you can move. Leave the rest to the managers.',
  },
  account: {
    head: 'Tell the story.',
    line: 'Say what happened, whose calls held up, and what changes next quarter.',
  },
}

const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)))
export const statusOf = (score: number): Status =>
  score >= 80 ? 'Healthy' : score >= 60 ? 'Watch' : 'At risk'

export function quarterHealth(day: Day, decisions: readonly VpDecision[]) {
  const phase = phaseOf(day)
  const d = Math.min(day, QUARTER_DAYS)
  const after = day > QUARTER_DAYS
  const l = landing(day, decisions)
  const lanes = roadFor(day, decisions)
  const cov = coverage(d, decisions)
  const health = dataHealth(d, decisions)
  const won = totals(d, decisions).won
  const range = likelyRange(day, decisions)

  // Progress: closed and the AI forecast against plan.
  const prog = after ? won / l.quota : l.asIs / l.quota
  // Pipeline: open this quarter against what's left, and Q2 pipeline against today's pace.
  const q2Have = lanes.reduce((s, x) => s + x.nextQ, 0)
  const q2Pace = Q2_NEED * lanes.length * Math.min(1, Math.max(d, 1) / QUARTER_DAYS)
  const q2Ratio = q2Pace ? q2Have / q2Pace : 0
  const covRatio = after || cov.remaining === 0 ? 2 : cov.thisRatio
  // Data: commit that has gone quiet, and close dates already past.
  const past = health.filter((h) => h.issue.startsWith('Close date')).length
  const quietShare = l.asIs ? l.quiet / l.asIs : 0
  // Calls: how tightly the four calls agree once each is corrected for its track record.
  const spread = l.asIs ? (range.hi - range.lo) / l.asIs : 0

  const parts: Record<PartId, number> = {
    progress: clamp(((prog - 0.8) / 0.2) * 100),
    pipeline: after
      ? clamp(Math.min(1, q2Ratio) * 100)
      : clamp(Math.min(1, covRatio / 2) * 50 + Math.min(1, q2Ratio) * 50),
    data: clamp(100 - quietShare * 400 - past * 5),
    calls: clamp((1 - spread / 0.3) * 100),
  }
  const w = WEIGHTS[phase]
  const score = clamp((Object.keys(parts) as PartId[]).reduce((s, k) => s + parts[k] * w[k], 0))
  const order = (Object.keys(w) as PartId[]).sort((a, b) => w[b] - w[a])

  return {
    phase,
    score,
    status: statusOf(score),
    parts: order.map((id) => ({ id, label: PART_LABEL[id], score: parts[id], weight: w[id] })),
    /** The two parts that count most right now. */
    leans: order.slice(0, 2).map((id) => PART_LABEL[id].toLowerCase()),
    raw: { prog, won, q2Have, q2Ratio, cov, past, quietShare, quiet: l.quiet, quota: l.quota },
  }
}
