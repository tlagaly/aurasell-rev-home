/** Builds the full, deterministic dataset once. */
import { QUARTER_DAYS } from './calendar'
import { generateDeals, scaleTo } from './generate'
import { HEROES } from './heroes'
import { snapshot } from './replay'
import type { Deal } from './types'

/** Generated deals are scaled so wins land here; heroes then decide whether we hit quota. */
export const GENERATED_WON_TARGET = 12_400_000

function sortEvents(d: Deal): Deal {
  return { ...d, events: [...d.events].sort((a, b) => a.day - b.day) }
}

function wonAtEnd(deals: Deal[]): number {
  let sum = 0
  for (const d of deals) {
    const s = snapshot(d, QUARTER_DAYS)
    if (s && s.stage === 'Closed Won' && s.closeDay <= QUARTER_DAYS) sum += s.amount
  }
  return sum
}

function build(): Deal[] {
  const raw = generateDeals().map(sortEvents)
  const scaled = scaleTo(raw, wonAtEnd(raw), GENERATED_WON_TARGET)
  return [...HEROES.map(sortEvents), ...scaled]
}

export const DEALS: Deal[] = build()

const BY_ID = new Map(DEALS.map((d) => [d.id, d]))
export function dealById(id: string): Deal | undefined {
  return BY_ID.get(id)
}
