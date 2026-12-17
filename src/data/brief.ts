/**
 * The written brief: a short note like a sharp chief of staff would leave at 8am. What
 * moved, what it means, what to do. Every line cites its evidence. Text uses [[dealId]]
 * for deal references, which render as chips that open the deal.
 */
import { LAST_QUARTER_SLIPS } from './calibration'
import {
  QUARTER_DAYS,
  QUOTA,
  daysLeft,
  formatDay,
  lastForecastCall,
  phaseOf,
  weekOf,
} from './calendar'
import { dealById } from './dataset'
import {
  changesBetween,
  commitOf,
  coverage,
  dataHealth,
  snapshots,
  totals,
  vpCallAt,
} from './forecast'
import { HEROES } from './heroes'
import { firstName } from './people'
import { snapshot } from './replay'
import type { Day, VpDecision } from './types'
import { countWord, money, pct, signedMoney } from '../lib/format'

export interface BriefLine {
  /** The key fact, in bold: a number or a deal. Scan these alone and you have the brief. */
  lead: string
  /** A short status tag before the line. */
  tag: string
  text: string
  /** Where the claim comes from, shown on hover. */
  cite: string
  tone?: 'up' | 'down' | 'caution' | 'ai'
}

export interface Brief {
  headline: string
  lines: BriefLine[]
  /** A calm state is a real state. */
  calm?: boolean
}

export function decisionQueue(day: Day, decisions: readonly VpDecision[]) {
  return HEROES.filter((h) => h.hero?.lever)
    .map((h) => ({ deal: h, snap: snapshot(h, day, decisions) }))
    .filter(({ deal, snap }) => snap && snap.isOpen && !decisions.some((d) => d.dealId === deal.id))
    .sort((a, b) => (b.snap!.amount ?? 0) - (a.snap!.amount ?? 0))
}

export function briefFor(day: Day, decisions: readonly VpDecision[]): Brief {
  const phase = phaseOf(day)
  const t = totals(Math.min(day, QUARTER_DAYS), decisions)

  if (phase === 'reset') {
    const cov = coverage(day, decisions)
    const thin = cov.thisRatio < 2
    return {
      headline: `Week ${weekOf(day)}. ${thin ? 'Coverage is the thing to watch.' : 'A steady start.'}`,
      lines: [
        {
          tag: 'Coverage',
          lead: `${cov.thisRatio.toFixed(1)}x coverage`,
          text: `${money(cov.thisQ)} open against ${money(cov.remaining)} to close. ${thin ? 'Past quarters needed 2.5x.' : 'In line with past quarters.'}`,
          cite: 'Open opportunities closing this quarter, from the CRM as of this morning.',
          tone: thin ? 'caution' : undefined,
        },
        {
          tag: 'Watching',
          lead: 'Two patterns sank last quarter',
          text: `${LAST_QUARTER_SLIPS[0]!.cause} deals, and deals that ${LAST_QUARTER_SLIPS[1]!.cause.toLowerCase()}. I’ll flag both early.`,
          cite: 'Q4 FY26 slipped deals, grouped by buyer evidence at the time of the slip.',
          tone: 'ai',
        },
        {
          tag: 'Q2',
          lead: `${money(cov.nextQ)} already open`,
          text: `${pct(cov.nextRatio)} of a ${money(QUOTA)} plan, this early.`,
          cite: 'Opportunities with a close date in Q2 FY27.',
        },
      ],
    }
  }

  if (phase === 'inspect') {
    const since = lastForecastCall(day)
    const { shown, heldBack } = changesBetween(since, day, decisions)
    const before = totals(since, decisions)
    const delta = commitOf(t, 'manager') - commitOf(before, 'manager')
    const lines: BriefLine[] = [
      {
        tag: day - since <= 4 ? 'Since Thursday' : 'Since the call',
        lead: `${signedMoney(delta)} to ${money(commitOf(t, 'manager'))}`,
        text: `in the managers’ commit. ${countWord(shown.length)} changes matter${heldBack ? `; I held back ${heldBack} small ones` : ''}.`,
        cite: `Every commit change between ${formatDay(since)} and ${formatDay(day)}. Changes under $100K are held back unless they match a known pattern.`,
        tone: delta >= 0 ? 'up' : 'down',
      },
    ]
    const bw = snapshot(dealById('brightwater')!, day, decisions)
    if (bw && bw.calls.rep?.category === 'commit' && bw.calls.ai?.category !== 'commit') {
      lines.push({
        tag: 'AI disagrees',
        lead: '[[brightwater]]',
        text: `jumped to commit at ${money(bw.amount)} the day after the call. Only the champion is engaged, the pattern behind four of last quarter’s slips. Ask Rosa before Thursday.`,
        cite: 'Call and email participants for the last 30 days. Q4 FY26 slip analysis.',
        tone: 'ai',
      })
    }
    const ks = snapshot(dealById('kestrel')!, day, decisions)
    if (ks && ks.isOpen && ks.closeDay <= QUARTER_DAYS && ks.calls.ai?.category !== 'commit') {
      lines.push({
        tag: ks.calls.manager?.category === 'commit' ? 'Gone quiet' : 'Handled',
        lead: '[[kestrel]]',
        text: `has been quiet since a strong demo on ${formatDay(18)}. ${ks.calls.manager?.category === 'commit' ? 'Still in Priya’s commit.' : 'Priya already pulled it from commit. Good call.'}`,
        cite: 'Last buyer reply and close date history.',
        tone: ks.calls.manager?.category === 'commit' ? 'caution' : 'up',
      })
    }
    const sm = snapshot(dealById('summit')!, day, decisions)
    if (sm && sm.closeDay <= QUARTER_DAYS && sm.isOpen && day <= 45) {
      lines.push({
        tag: 'Good news',
        lead: '[[summit]]',
        text: 'pulled in from Q2. Their board approved budget early.',
        cite: 'Close date change on Feb 5, buyer note from Feb 3.',
        tone: 'up',
      })
    }
    const crg = snapshot(dealById('corrigan')!, day, decisions)
    if (crg && day <= 45) {
      lines.push({
        tag: 'Worth a thanks',
        lead: '[[corrigan]]',
        text: 'came out of commit early, with the buyer’s own reason. Amara did it right; tell them.',
        cite: 'Rep note on Jan 30, confirmed by a buyer email.',
      })
    }
    if (lines.length === 1 && shown[0]) {
      lines.push({
        tag: 'Biggest change',
        lead: `[[${shown[0].dealId}]]`,
        text: `${shown[0].detail.toLowerCase()}.`,
        cite: 'Forecast category history.',
      })
    }
    return { headline: `Week ${weekOf(day)}. Here’s what moved since the last call.`, lines }
  }

  if (phase === 'close') {
    const gap = QUOTA - t.won
    const queue = decisionQueue(day, decisions)
    const lines: BriefLine[] = [
      {
        tag: 'Where we are',
        lead: `${money(Math.max(0, gap))} to go`,
        text: `in ${daysLeft(day)} days. ${money(t.won)} closed; your call Thursday was ${money(vpCallAt(day, decisions) ?? 0)}.`,
        cite: 'Closed-won this quarter, and the last call Maya submitted.',
      },
    ]
    // Closed loops come first: the brief shows only three lines until expanded.
    for (const d of decisions) {
      const deal = dealById(d.dealId)
      const outcomeDay = d.day + 6
      if (deal?.hero?.lever && day >= outcomeDay) {
        lines.push({
          tag: 'Follow-up',
          lead: `You acted on [[${d.dealId}]]`,
          text: `${day - d.day} days ago. ${deal.hero.lever.outcome}`,
          cite: `Your decision on ${formatDay(d.day)}, and buyer activity since.`,
          tone: 'up',
        })
      }
    }
    // The same quiet commit the headline number counts: in AI commit, no buyer reply in a month.
    const quietIds = new Set(
      dataHealth(Math.min(day, QUARTER_DAYS), decisions)
        .filter((h) => h.issue.startsWith('In commit'))
        .map((h) => h.dealId),
    )
    const quiet = snapshots(Math.min(day, QUARTER_DAYS), decisions)
      .filter((s) => quietIds.has(s.deal.id))
      .reduce((sum, s) => sum + s.amount, 0)
    if (quiet > 0) {
      lines.push({
        tag: 'First',
        lead: `${money(quiet)} gone quiet`,
        text: 'No buyer reply in a month, still in commit. Ask the managers what’s real before Thursday.',
        cite: 'Commit deals with no buyer email, call or meeting in 30 days.',
        tone: 'caution',
      })
    }
    if (queue.length) {
      lines.push({
        tag: quiet > 0 ? 'Then' : 'Your move',
        lead: `${queue.length === 1 ? 'One deal needs' : `${countWord(queue.length)} deals need`} you`,
        text: `${queue.map((q) => `[[${q.deal.id}]]`).join(', ')}. The managers have the rest.`,
        cite: 'Open deals where the next step needs VP authority, an exec contact, or a cross-team unblock.',
        tone: 'ai',
      })
    }
    if (!queue.length && decisions.every((d) => day < d.day + 6))
      return { headline: 'Nothing needs you today.', lines, calm: true }
    return {
      headline: queue.length
        ? quiet > 0
          ? `Quiet commit first, then ${queue.length === 1 ? 'one deal' : `${countWord(queue.length).toLowerCase()} deals`}.`
          : `${queue.length === 1 ? 'One deal needs' : `${countWord(queue.length)} deals need`} you this week.`
        : 'The moves are paying off.',
      lines,
    }
  }

  // account
  const end = totals(QUARTER_DAYS, decisions)
  const att = end.won / QUOTA
  return {
    headline: `Q1 closed at ${money(end.won)}, ${pct(att)} of plan.`,
    lines: [
      {
        tag: 'The calls',
        lead: `You said ${money(vpCallAt(31, decisions) ?? 0)}`,
        text: `at the week-5 call. The AI said ${money(commitOf(totals(31, decisions), 'ai'))}, the reps ${money(commitOf(totals(31, decisions), 'rep'))}.`,
        cite: 'Calls as submitted on Thu Feb 4, against closed-won at quarter end.',
      },
      {
        tag: decisions.length ? 'What moved it' : 'Missed',
        lead:
          decisions.length > 0
            ? `${money(decisions.reduce((s, d) => s + (snapshot(dealById(d.dealId)!, QUARTER_DAYS, decisions)?.amount ?? 0), 0))} from your decisions`
            : 'Three deals slipped to Q2',
        text:
          decisions.length > 0
            ? `${countWord(decisions.length).toLowerCase()} in the last three weeks. The gap between a miss and the number.`
            : 'Each needed a VP decision, and each had a clear lever.',
        cite: 'Decisions log, with reasons, and the outcome of each deal.',
        tone: decisions.length ? 'up' : 'down',
      },
      {
        tag: 'Drafted',
        lead: 'The story for Victor',
        text: 'is below. It leads with what we learned, not just what we hit.',
        cite: 'Built from this quarter’s calls, slips and decisions.',
        tone: 'ai',
      },
    ],
  }
}

export function ownerLine(dealId: string): string {
  const d = dealById(dealId)
  return d ? firstName(d.ownerId) : ''
}
