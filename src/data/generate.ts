/**
 * Seeded generator for the bulk of the pipeline. The hero deals carry the story; these
 * deals make the totals, coverage and movement look like a real quarter.
 */
import { QUARTER_DAYS } from './calendar'
import { MANAGERS, REPS } from './people'
import { between, intBetween, mulberry32, pick, type Rng } from './rng'
import type { Category, Deal, DealEvent, Stage } from './types'

const PREFIX = [
  'Alder',
  'Bluefin',
  'Cascade',
  'Driftwood',
  'Ember',
  'Fairhaven',
  'Granite',
  'Harbor',
  'Ironwood',
  'Juniper',
  'Keystone',
  'Lakeshore',
  'Meridian',
  'Northgate',
  'Oakridge',
  'Pinecrest',
  'Quarry',
  'Redwood',
  'Saltmarsh',
  'Tidewater',
  'Upland',
  'Vantage',
  'Westbrook',
  'Yarrow',
  'Zephyr',
  'Beacon',
  'Copperline',
  'Delta',
  'Evergreen',
  'Foxglove',
]
const SUFFIX = [
  'Health',
  'Logistics',
  'Foods',
  'Labs',
  'Partners',
  'Group',
  'Systems',
  'Energy',
  'Outfitters',
  'Analytics',
  'Freight',
  'Brands',
  'Clinics',
  'Holdings',
  'Robotics',
]
const INDUSTRY: Record<string, string> = {
  Health: 'Healthcare',
  Clinics: 'Healthcare',
  Logistics: 'Logistics',
  Freight: 'Logistics',
  Foods: 'Food & beverage',
  Labs: 'Life sciences',
  Partners: 'Professional services',
  Group: 'Professional services',
  Systems: 'Software',
  Energy: 'Energy',
  Outfitters: 'Retail',
  Analytics: 'Software',
  Brands: 'Retail',
  Holdings: 'Financial services',
  Robotics: 'Manufacturing',
}
const TITLES = [
  'AP automation',
  'Corporate cards',
  'Expense management',
  'Procurement suite',
  'Spend platform',
  'Travel and expenses',
  'Vendor management',
]

const POSITIVE = [
  'Champion booked a follow-up with their controller.',
  'Security review passed.',
  'Economic buyer joined the business case review.',
  'Pilot results shared internally by the buyer.',
]
const NEGATIVE = [
  'Champion missed the last two meetings.',
  'Buyer is evaluating a competitor.',
  'No reply to the proposal in 10 days.',
  'Budget owner changed roles.',
]

type Outcome = 'won' | 'lost' | 'slip'

const STAGES: Stage[] = ['Discovery', 'Evaluation', 'Proposal', 'Negotiation']

function amount(rng: Rng): number {
  // log-normal-ish: most deals $40-150K, a few large ones
  const x = Math.exp(between(rng, Math.log(35_000), Math.log(260_000)))
  return Math.round(x / 1000) * 1000
}

function downgrade(c: Category): Category {
  return c === 'commit' ? 'best' : c === 'best' ? 'pipeline' : c
}

function managerFor(repId: string): string {
  return REPS.find((r) => r.id === repId)?.managerId ?? MANAGERS[0]!.id
}

function buildDeal(rng: Rng, i: number, nextQuarter: boolean): Deal {
  const rep = pick(rng, REPS)
  const mgr = managerFor(rep.id)
  const suffix = pick(rng, SUFFIX)
  const account = `${pick(rng, PREFIX)} ${suffix}`
  const created = nextQuarter ? intBetween(rng, -20, 70) : intBetween(rng, -70, 25)
  const closeDay = nextQuarter
    ? intBetween(rng, QUARTER_DAYS + 10, QUARTER_DAYS + 90)
    : intBetween(rng, Math.max(created + 14, 12), QUARTER_DAYS)
  const startStage = pick(rng, nextQuarter ? STAGES.slice(0, 2) : STAGES.slice(1))
  const events: DealEvent[] = [
    { day: created, by: rep.id, type: 'created', amount: amount(rng), stage: startStage, closeDay },
  ]

  const callDay = Math.max(created, 1) + intBetween(rng, 0, 3)

  if (nextQuarter) {
    const cat: Category = rng() < 0.3 ? 'best' : 'pipeline'
    events.push({ day: callDay, by: rep.id, type: 'call', caller: 'rep', category: cat })
    events.push({ day: callDay + 1, by: mgr, type: 'call', caller: 'manager', category: cat })
    events.push({ day: callDay + 1, by: 'ai', type: 'call', caller: 'ai', category: 'pipeline' })
    return {
      id: `g${i}`,
      account,
      title: pick(rng, TITLES),
      ownerId: rep.id,
      industry: INDUSTRY[suffix] ?? 'Other',
      events,
    }
  }

  const r = rng()
  const outcome: Outcome = r < 0.5 ? 'won' : r < 0.72 ? 'lost' : 'slip'

  // Rep's first call leans optimistic.
  const repStart: Category =
    outcome === 'won'
      ? rng() < 0.6
        ? 'commit'
        : 'best'
      : rng() < 0.4
        ? 'commit'
        : rng() < 0.6
          ? 'best'
          : 'pipeline'
  events.push({ day: callDay, by: rep.id, type: 'call', caller: 'rep', category: repStart })
  // Managers mostly follow, sometimes shade down.
  const mgrStart = rng() < 0.2 ? downgrade(repStart) : repStart
  events.push({ day: callDay + 1, by: mgr, type: 'call', caller: 'manager', category: mgrStart })
  // AI starts with a noisy read of the truth.
  const aiStart: Category =
    outcome === 'won'
      ? rng() < 0.65
        ? 'commit'
        : 'best'
      : rng() < 0.7
        ? rng() < 0.5
          ? 'best'
          : 'pipeline'
        : 'commit'
  events.push({ day: callDay + 1, by: 'ai', type: 'call', caller: 'ai', category: aiStart })

  // Stage progress
  let stageIdx = STAGES.indexOf(startStage)
  let d = callDay
  while (stageIdx < STAGES.length - 1 && d < closeDay - 10) {
    d += intBetween(rng, 8, 20)
    if (d >= closeDay - 5) break
    stageIdx += 1
    events.push({ day: d, by: rep.id, type: 'stage', stage: STAGES[stageIdx]! })
  }

  // Buyer signals
  const sigDay = Math.min(closeDay - 3, callDay + intBetween(rng, 5, 30))
  if (sigDay > callDay) {
    const positive = outcome === 'won' ? rng() < 0.8 : rng() < 0.35
    events.push({
      day: sigDay,
      by: rep.id,
      type: 'buyer',
      tone: positive ? 'positive' : 'negative',
      text: pick(rng, positive ? POSITIVE : NEGATIVE),
    })
  }

  // AI sharpens as close approaches.
  const aiFix = Math.max(callDay + 2, closeDay - intBetween(rng, 12, 25))
  const aiTruth: Category = outcome === 'won' ? 'commit' : outcome === 'lost' ? 'pipeline' : 'best'
  if (aiTruth !== aiStart)
    events.push({ day: aiFix, by: 'ai', type: 'call', caller: 'ai', category: aiTruth })

  if (outcome === 'won') {
    if (repStart !== 'commit') {
      const up = Math.max(callDay + 2, closeDay - intBetween(rng, 5, 18))
      events.push({ day: up, by: rep.id, type: 'call', caller: 'rep', category: 'commit' })
      events.push({ day: up + 1, by: mgr, type: 'call', caller: 'manager', category: 'commit' })
    }
    events.push({ day: closeDay, by: rep.id, type: 'stage', stage: 'Closed Won' })
    for (const [caller, by] of [
      ['rep', rep.id],
      ['manager', mgr],
      ['ai', 'ai'],
    ] as const)
      events.push({ day: closeDay, by, type: 'call', caller, category: 'won' })
  } else if (outcome === 'lost') {
    const lostDay = Math.max(callDay + 3, closeDay - intBetween(rng, 0, 8))
    // Bad news arrives late from the rep (the pattern the research describes).
    events.push({ day: lostDay, by: rep.id, type: 'stage', stage: 'Closed Lost' })
    for (const [caller, by] of [
      ['rep', rep.id],
      ['manager', mgr],
      ['ai', 'ai'],
    ] as const)
      events.push({ day: lostDay, by, type: 'call', caller, category: 'lost' })
  } else {
    const slipDay = Math.max(callDay + 3, closeDay - intBetween(rng, 0, 10))
    events.push({
      day: slipDay,
      by: rep.id,
      type: 'close',
      closeDay: QUARTER_DAYS + intBetween(rng, 15, 60),
    })
    events.push({ day: slipDay, by: rep.id, type: 'call', caller: 'rep', category: 'pipeline' })
    events.push({
      day: slipDay + 1,
      by: mgr,
      type: 'call',
      caller: 'manager',
      category: 'pipeline',
    })
    events.push({ day: slipDay, by: 'ai', type: 'call', caller: 'ai', category: 'pipeline' })
  }

  events.sort((a, b) => a.day - b.day)
  return {
    id: `g${i}`,
    account,
    title: pick(rng, TITLES),
    ownerId: rep.id,
    industry: INDUSTRY[suffix] ?? 'Other',
    events,
  }
}

export function generateDeals(seed = 2027, inQuarter = 140, nextQuarter = 55): Deal[] {
  const rng = mulberry32(seed)
  const deals: Deal[] = []
  const used = new Set<string>()
  let i = 0
  while (deals.length < inQuarter + nextQuarter) {
    const d = buildDeal(rng, i++, deals.length >= inQuarter)
    if (used.has(d.account)) continue
    used.add(d.account)
    deals.push(d)
  }
  return deals
}

/** Scale amounts so generated wins land on a target, keeping the story's totals stable. */
export function scaleTo(deals: Deal[], currentWon: number, targetWon: number): Deal[] {
  const k = targetWon / currentWon
  return deals.map((d) => ({
    ...d,
    events: d.events.map((e) =>
      e.type === 'created' || e.type === 'amount'
        ? { ...e, amount: Math.round((e.amount * k) / 1000) * 1000 }
        : e,
    ),
  }))
}
