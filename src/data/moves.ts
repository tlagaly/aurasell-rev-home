/**
 * Moves: the places where the VP's own resources change an outcome. This is the
 * "resource allocator" idea. The home doesn't show Maya everything. It shows where their
 * time, title and authority are worth spending, and where their people are stuck.
 *
 * Each move carries the assumptions the AI made to propose it. Maya checks those before
 * anything goes out, and they shape the move itself. Approval is never a single yes.
 */
import { decisionQueue } from './brief'
import { PHASE_START, QUARTER_DAYS, QUOTA } from './calendar'
import { commitOf, dataHealth, snapshots, totals } from './forecast'
import { MANAGER_RECORDS, needsCoaching } from './calibration'
import { MANAGERS, managerOf } from './people'
import type { Day, Deal, DealSnapshot, Lever, VpDecision } from './types'
import { countWord, money } from '../lib/format'

/** What the VP spends on a move. */
export type Resource = 'title' | 'authority' | 'unblock'

export const RESOURCE: Record<Resource, { label: string; blurb: string }> = {
  title: { label: 'Open a door', blurb: 'An exec-to-exec conversation only a VP can open' },
  authority: { label: 'Make the call', blurb: 'A price or terms decision only a VP can make' },
  unblock: { label: 'Clear the path', blurb: 'Get two teams talking so the deal can move' },
}

export const RESOURCE_OF: Record<Lever, Resource> = {
  'exec-call': 'title',
  intro: 'title',
  discount: 'authority',
  legal: 'unblock',
}

export interface Assumption {
  id: string
  /** What the AI believes. */
  claim: string
  /** Where it comes from, so the VP can judge it. */
  source: string
  /** Weak evidence the AI itself flags. */
  shaky?: boolean
}

export interface MoveOption {
  id: string
  label: string
  choices: { id: string; label: string; note?: string }[]
  default: string
}

export interface MoveSpec {
  /** The first day the evidence behind this move exists. Before that, it isn't a move yet. */
  from: Day
  /** Who the message goes to. */
  to: string
  assumptions: Assumption[]
  options: MoveOption[]
  /** The message, rebuilt as the VP shapes the move. */
  draft: (p: Record<string, string>, ctx: { cc: string | null }) => string
  /** The question to ask the rep first, when the VP isn't sure of the evidence. */
  checkFirst: string
  /** The last time a move like this was made, and what happened. Decisions with memory. */
  lastTime: string
  /** What the AI can't see for this move, and who could fill it in. */
  blindSpot: { text: string; who: string }
  /** The move in a few words, for the headline: what it takes and who it's with. */
  hook: string
}

/** Hand-written for the story's deals. In the product these come from an agent's prep. */
export const MOVE_SPECS: Record<string, MoveSpec> = {
  halden: {
    from: 52,
    to: 'Elena, General Counsel',
    assumptions: [
      {
        id: 'rounds',
        claim: 'Redlines have gone back and forth four times on one clause, the liability cap.',
        source: 'Redline history, Feb 17 to Feb 25',
      },
      {
        id: 'never-met',
        claim: 'The two GCs have only traded documents. They’ve never spoken.',
        source: 'Calendar and email: no meetings between the legal teams',
      },
      {
        id: 'cap',
        claim: 'Halden would accept a cap of 2x fees.',
        source: 'Diego’s note on Feb 25. The buyer hasn’t said so in writing.',
        shaky: true,
      },
    ],
    options: [
      {
        id: 'cap',
        label: 'What Elena can offer',
        choices: [
          { id: '1.5x', label: '1.5x fees' },
          { id: '2x', label: '2x fees' },
          { id: 'elena', label: 'Their call', note: 'Elena decides on the call' },
        ],
        // The 2x claim rests on weak evidence, so the default leaves it to Elena.
        default: 'elena',
      },
      {
        id: 'when',
        label: 'When',
        choices: [
          { id: 'week', label: 'This week' },
          { id: 'next', label: 'Next week', note: 'Leaves under a week to sign' },
        ],
        default: 'week',
      },
    ],
    draft: (p, { cc }) => {
      const offer =
        p.cap === 'elena'
          ? 'You have room to decide the cap on the call.'
          : `We can go to ${p.cap} fees if it closes the point.`
      const when = p.when === 'next' ? 'early next week' : 'this week'
      return `Elena, could you get 20 minutes with Halden’s GC ${when} on the liability cap? ${offer} Diego has the history.${cc ? ` ${cc} and I are around if you need us.` : ' I’m around if you need me.'}`
    },
    checkFirst:
      'Diego, before I ask Elena to call their GC: has Halden actually said 2x fees would work, or is that our read?',
    hook: 'you get Elena on with their GC, one call between the lawyers',
    lastTime: 'Last time: Elena settled a cap with Corrigan’s GC in one call. Signed 6 days later.',
    blindSpot: {
      text: 'I only see our side of the redlines, not Halden’s internal notes.',
      who: 'Diego',
    },
  },
  brightwater: {
    from: 45,
    to: 'Ruth, CFO at Brightwater',
    assumptions: [
      {
        id: 'single',
        claim: 'Only the champion, Dana, is engaged. Their CFO has never been on a call with us.',
        source: 'Call and email participants, last 30 days',
      },
      {
        id: 'compare',
        claim: 'The CFO wants to compare us against their incumbent before signing.',
        source: 'Dana, relayed by Marcus on Feb 18',
      },
      {
        id: 'budget',
        claim: 'Budget is approved.',
        source: 'Marcus’s note on Feb 5, from the champion only. No buyer email confirms it.',
        shaky: true,
      },
    ],
    options: [
      {
        id: 'who',
        label: 'Who joins',
        choices: [
          { id: 'me', label: 'Just me' },
          { id: 'cro', label: 'Me and Victor', note: 'Heavier, use once a quarter' },
        ],
        default: 'me',
      },
      {
        id: 'ask',
        label: 'The ask',
        choices: [
          { id: 'call', label: '30-minute call' },
          { id: 'note', label: 'A note, no meeting' },
        ],
        default: 'call',
      },
    ],
    draft: (p) => {
      const who = p.who === 'cro' ? ' Victor, our CRO, would like to join as well.' : ''
      const ask =
        p.ask === 'note'
          ? 'If it helps, I can send a one-page comparison against your current setup so you have it before you decide.'
          : 'Would 30 minutes this week work to walk through the business case and how we compare with your current setup? Marcus will join, and I’ll keep it tight.'
      return `Hi Ruth, I lead sales at Ledgerline. Dana and their team have done a lot of work with Marcus on the AP rollout, and I want to make sure you have what you need from us before quarter end.${who} ${ask}`
    },
    checkFirst:
      'Marcus, before I reach out to Ruth: do we have anything from Brightwater in writing that says budget is approved?',
    hook: 'you open a call with their CFO, which only a VP can',
    lastTime: 'Last time: a CFO call at Northwind in Q3. It closed 9 days later.',
    blindSpot: {
      text: 'I can’t see who else Brightwater is evaluating, or when their budget closes.',
      who: 'Marcus',
    },
  },
  orbital: {
    from: 60,
    to: 'Sofia, the rep on Orbital Media',
    assumptions: [
      {
        id: 'paper',
        claim: 'Paper is ready and there are no open redlines.',
        source: 'Order form out since February, no open redlines in the CRM',
      },
      {
        id: 'price',
        claim: 'The only thing between us and a signature is price.',
        source: 'Buyer request on Mar 5: 15% off to sign by Mar 31',
      },
      {
        id: 'term',
        claim: 'They’d take a two-year term in exchange for the discount.',
        source: 'Sofia’s read. Not raised with the buyer yet.',
        shaky: true,
      },
    ],
    options: [
      {
        id: 'discount',
        label: 'Discount',
        choices: [
          { id: '10', label: '10%' },
          { id: '15', label: '15%', note: 'What they asked for' },
          { id: '20', label: '20%', note: 'Above your usual limit' },
        ],
        default: '15',
      },
      {
        id: 'term',
        label: 'In exchange for',
        choices: [
          { id: '2y', label: 'Two-year term' },
          { id: '1y', label: 'Nothing extra' },
        ],
        default: '2y',
      },
    ],
    draft: (p, { cc }) => {
      const term = p.term === '2y' ? ' on a two-year term' : ''
      const counter = p.discount === '10' ? ' Start there and tell me if they push back.' : ''
      return `Approving ${p.discount}% for Orbital Media${term}, conditional on signature by Mar 31.${counter} Sofia, please send the revised order form today${cc ? ` and loop in ${cc}` : ''}.`
    },
    checkFirst:
      'Sofia, before I approve the discount: have you floated the two-year term with Orbital, or is that still our idea?',
    hook: 'you make the price call, which only a VP can',
    lastTime: 'Last time: 15% on a two-year term at Pinecrest held margin, and they renewed.',
    blindSpot: { text: 'I can’t see the competing quote Orbital mentioned.', who: 'Sofia' },
  },
}

export interface Move {
  deal: Deal
  snap: DealSnapshot
  resource: Resource
  spec: MoveSpec
  /** What landing the deal adds to the quarter, if the AI doesn't already count it. */
  lift: number
}

export function movesFor(day: Day, decisions: readonly VpDecision[]): Move[] {
  if (day > QUARTER_DAYS || day < PHASE_START.inspect) return []
  return decisionQueue(day, decisions)
    .filter(({ deal }) => MOVE_SPECS[deal.id] && day >= MOVE_SPECS[deal.id]!.from)
    .map(({ deal, snap }) => ({
      deal,
      snap: snap!,
      resource: RESOURCE_OF[deal.hero!.lever!.kind],
      spec: MOVE_SPECS[deal.id]!,
      lift: snap!.calls.ai?.category === 'commit' ? 0 : snap!.amount,
    }))
    .sort((a, b) => b.lift - a.lift || a.snap.closeDay - b.snap.closeDay)
}

/** Where the quarter lands as it stands, and with the VP's open moves made. */
export function landing(day: Day, decisions: readonly VpDecision[]) {
  const d = Math.min(day, QUARTER_DAYS)
  const t = totals(d, decisions)
  const asIs = day >= QUARTER_DAYS ? t.won : commitOf(t, 'ai')
  const moves = movesFor(day, decisions)
  // Round the parts before adding them, so the numbers on the page add up as written.
  const r = (v: number) => Math.round(v / 1e5) * 1e5
  const lift = r(moves.reduce((s, m) => s + m.lift, 0))
  const quietIds = new Set(
    dataHealth(d, decisions)
      .filter((h) => h.issue.startsWith('In commit'))
      .map((h) => h.dealId),
  )
  const quiet = snapshots(d, decisions)
    .filter((s) => quietIds.has(s.deal.id))
    .reduce((t2, s) => t2 + s.amount, 0)
  const rounded = r(asIs)
  return {
    won: t.won,
    asIs: rounded,
    withMoves: rounded + lift,
    lift,
    /** AI commit with no buyer activity in a month. Counted in asIs. */
    quiet,
    low: rounded - quiet,
    moves,
    quota: QUOTA,
  }
}

export interface Unblock {
  id: string
  tag: 'Data gap' | 'Product' | 'Coaching'
  /** Button label, when it isn't "Ask {who}". */
  action?: string
  who: string
  title: string
  ask: string
  managers: string[]
  dealIds: string[]
}

const listNames = (xs: string[]) =>
  xs.length <= 1 ? (xs[0] ?? '') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`

/** The feature some open deals are waiting on, from the release schedule. Fictional. */
export const BLOCKING_FEATURE = { name: 'the NetSuite sync', ships: 'Apr 6', beta: 'Mar 26' }

/**
 * People who are stuck, and who could unstick them. No deal detail, just the ask. Product
 * shows up only where it touches revenue: deals waiting on a feature that ships too late.
 */
export function unblocks(day: Day, decisions: readonly VpDecision[]): Unblock[] {
  const out: Unblock[] = []
  if (day >= 50 && day <= QUARTER_DAYS) {
    const waiting = snapshots(day, decisions)
      .filter(
        (s) =>
          s.isOpen &&
          !s.deal.hero &&
          s.closeDay <= QUARTER_DAYS &&
          (s.calls.ai?.category === 'best' || s.calls.ai?.category === 'pipeline'),
      )
      .sort((x, y) => y.amount - x.amount)
      .slice(0, 3)
    if (waiting.length) {
      const sum = waiting.reduce((t, s) => t + s.amount, 0)
      const f = BLOCKING_FEATURE
      out.push({
        id: 'feature',
        tag: 'Product',
        who: 'Jordan in Product',
        title: `${listNames(waiting.map((w) => w.deal.account.split(' ')[0]!))} (${money(sum)}) wait on ${f.name}`,
        ask: `It ships ${f.ships}, after quarter end. Jordan in Product could open a beta to them by ${f.beta}`,
        managers: [...new Set(waiting.map((s) => managerOf(s.deal.ownerId).name.split(' ')[0]!))],
        dealIds: waiting.map((s) => s.deal.id),
      })
    }
  }
  const stale = dataHealth(day, decisions)
  if (stale.length) {
    out.push({
      id: 'stale-commits',
      tag: 'Data gap',
      who: 'Kai in RevOps',
      title: `${stale.length} commit deal${stale.length > 1 ? 's have' : ' has'} no buyer contact logged`,
      ask: `Kai in RevOps can check ${stale.length > 1 ? 'them' : 'it'} with the managers before Thursday`,
      managers: [...new Set(stale.map((s) => managerOf(s.ownerId).name.split(' ')[0]!))],
      dealIds: stale.map((s) => s.dealId),
    })
  }
  // Coaching, from the inspect phase through quarter end: the manager whose calls run high and
  // keep climbing. Framed as time they give, not a grade.
  if (day >= 21 && day <= QUARTER_DAYS) {
    for (const m of MANAGERS) {
      const errors = MANAGER_RECORDS[m.id] ?? []
      if (!needsCoaching(errors)) continue
      const name = m.name.split(' ')[0]!
      out.push({
        id: `coach-${m.id}`,
        tag: 'Coaching',
        who: name,
        action: `Offer ${name} the time`,
        title: `${name}’s calls have run high and climbed four quarters straight`,
        ask: 'Walk the commit together before Thursday. A second pair of eyes, not a correction',
        managers: [name],
        dealIds: [],
      })
    }
  }
  return out
}

/** The one sentence at the top of the home. Split so the part that needs Maya can stand out. */
export function arcHeadline(day: Day, decisions: readonly VpDecision[]) {
  const l = landing(day, decisions)
  const n = l.moves.length
  const m = (v: number) => `$${(v / 1e6).toFixed(1)}M`
  if (day > QUARTER_DAYS) {
    return l.won >= QUOTA
      ? { before: `The quarter closed at ${m(l.won)}, `, emph: 'above plan', after: '.' }
      : {
          before: `The quarter closed at ${m(l.won)}, `,
          emph: `${m(QUOTA - l.won)} short`,
          after: ' of plan.',
        }
  }
  if (n === 0) {
    const gap = QUOTA - l.asIs
    return gap > 0
      ? { before: `Landing at ${m(l.asIs)}, `, emph: `${m(gap)} short`, after: ' of plan.' }
      : { before: `Landing at ${m(l.asIs)}, `, emph: 'at plan', after: '.' }
  }
  const moves = `${countWord(n)} move${n > 1 ? 's' : ''}`
  if (l.asIs >= QUOTA)
    return {
      before: `Landing at ${m(l.asIs)}, above plan. `,
      emph: moves,
      after: ` add ${m(l.lift)} of cushion.`,
    }
  // Moves are upside, not the call: they "could add", and the headline never promises plan.
  return {
    before: `Landing at ${m(l.asIs)}. `,
    emph: moves,
    after:
      l.quiet > l.lift
        ? ` could add ${m(l.lift)}, but ${m(l.quiet)} of commit has gone quiet.`
        : l.withMoves >= QUOTA
          ? ` could add ${m(l.lift)}, enough to reach plan if all land.`
          : ` could add ${m(l.lift)}. Still short of plan.`,
  }
}
