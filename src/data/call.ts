/**
 * The call Maya can defend: their own last call, and the range the four calls point to once each
 * is corrected by its track record. Shared by the headline number and "Who's calling what", so
 * the page shows one range, not two.
 */
import { TRACK_RECORDS } from './calibration'
import { QUARTER_DAYS } from './calendar'
import { commitOf, totals, vpCallAt } from './forecast'
import type { Day, VpDecision } from './types'

export function likelyRange(day: Day, decisions: readonly VpDecision[]) {
  const t = totals(Math.min(day, QUARTER_DAYS), decisions)
  const vp = vpCallAt(day, decisions) ?? 0
  const calls = {
    vp,
    ai: commitOf(t, 'ai'),
    manager: commitOf(t, 'manager'),
    rep: commitOf(t, 'rep'),
  }
  const usual = (Object.keys(calls) as (keyof typeof calls)[]).map((k) => {
    const rec = TRACK_RECORDS.find((r) => r.caller === k)!
    const avg = rec.errors.reduce((x, y) => x + y, 0) / rec.errors.length
    return calls[k] / (1 + avg)
  })
  const round = (v: number) => Math.round(v / 100_000) * 100_000
  return { vp, lo: round(Math.min(...usual)), hi: round(Math.max(...usual)) }
}
