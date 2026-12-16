/** Replays a deal's events up to a day. Pure and fast enough to run on every scrub. */
import { QUARTER_DAYS } from './calendar'
import type { Caller, Day, Deal, DealSnapshot, VpDecision } from './types'

export function eventApplies(
  e: { day: Day; ifDecision?: boolean },
  dealId: string,
  decisions: readonly VpDecision[],
): boolean {
  if (e.ifDecision === undefined) return true
  const decided = decisions.some((d) => d.dealId === dealId)
  return e.ifDecision === decided
}

export function snapshot(
  deal: Deal,
  day: Day,
  decisions: readonly VpDecision[] = [],
): DealSnapshot | null {
  let amount = 0
  let stage: DealSnapshot['stage'] = 'Discovery'
  let closeDay = 0
  let slips = 0
  let created = false
  const calls: DealSnapshot['calls'] = {
    rep: undefined,
    manager: undefined,
    ai: undefined,
    vp: undefined,
  }
  let lastBuyerSignal: DealSnapshot['lastBuyerSignal']

  for (const e of deal.events) {
    if (e.day > day) break
    if (!eventApplies(e, deal.id, decisions)) continue
    switch (e.type) {
      case 'created':
        created = true
        amount = e.amount
        stage = e.stage
        closeDay = e.closeDay
        break
      case 'stage':
        stage = e.stage
        break
      case 'amount':
        amount = e.amount
        break
      case 'close':
        if (e.closeDay > closeDay) slips += 1
        closeDay = e.closeDay
        break
      case 'call':
        calls[e.caller as Caller] = { category: e.category, reason: e.reason, day: e.day, by: e.by }
        break
      case 'buyer':
        lastBuyerSignal = { day: e.day, tone: e.tone, text: e.text }
        break
    }
  }
  if (!created) return null
  return {
    deal,
    amount,
    stage,
    closeDay,
    calls,
    slips,
    lastBuyerSignal,
    isOpen: stage !== 'Closed Won' && stage !== 'Closed Lost',
  }
}

/** Is this deal part of this quarter's forecast as of the snapshot? */
export function inQuarter(s: DealSnapshot): boolean {
  return s.closeDay <= QUARTER_DAYS
}
