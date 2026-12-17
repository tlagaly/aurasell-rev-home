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
          text: `${money(cov.thisQ)} of open pipeline against ${money(cov.remaining)} still to close, ${cov.thisRatio.toFixed(1)}x coverage. ${thin ? 'Past quarters needed 2.5x.' : 'That’s in line with past quarters.'}`,
          cite: 'Open opportunities closing this quarter, from the CRM as of this morning.',
          tone: thin ? 'caution' : undefined,
        },
        {
          text: `Last quarter’s slips mostly came from two patterns: ${LAST_QUARTER_SLIPS[0]!.cause.toLowerCase()} deals and deals that ${LAST_QUARTER_SLIPS[1]!.cause.toLowerCase()}. I’ll flag either one early this quarter.`,
          cite: 'Q4 FY26 slipped deals, grouped by buyer evidence at the time of the slip.',
          tone: 'ai',
        },
        {
          text: `Next quarter has ${money(cov.nextQ)} in early pipeline, ${pct(cov.nextRatio)} of a ${money(QUOTA)} plan.`,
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
        text: `Since ${day - since <= 4 ? 'Thursday’s' : 'the last'} forecast call, the managers’ commit moved ${signedMoney(delta)} to ${money(commitOf(t, 'manager'))}. ${shown.length} changes matter${heldBack ? `, and I held back ${heldBack} small ones` : ''}.`,
        cite: `Every commit change between ${formatDay(since)} and ${formatDay(day)}. Changes under $100K are held back unless they match a known pattern.`,
        tone: delta >= 0 ? 'up' : 'down',
      },
    ]
    const bw = snapshot(dealById('brightwater')!, day, decisions)
    if (bw && bw.calls.rep?.category === 'commit' && bw.calls.ai?.category !== 'commit') {
      lines.push({
        text: `[[brightwater]] jumped to commit at ${money(bw.amount)} the day after the call. I disagree: only the champion is engaged, and that pattern sank four of last quarter’s slips. Worth a question for Rosa before Thursday.`,
        cite: 'Call and email participants for the last 30 days. Q4 FY26 slip analysis.',
        tone: 'ai',
      })
    }
    const ks = snapshot(dealById('kestrel')!, day, decisions)
    if (ks && ks.isOpen && ks.closeDay <= QUARTER_DAYS && ks.calls.ai?.category !== 'commit') {
      lines.push({
        text: `[[kestrel]] hasn’t had a buyer reply since a strong demo on ${formatDay(18)}. ${ks.calls.manager?.category === 'commit' ? 'It’s still in Priya’s commit.' : 'Priya already moved it out of commit, which was the right call.'}`,
        cite: 'Last buyer reply and close date history.',
        tone: ks.calls.manager?.category === 'commit' ? 'caution' : 'up',
      })
    }
    const sm = snapshot(dealById('summit')!, day, decisions)
    if (sm && sm.closeDay <= QUARTER_DAYS && sm.isOpen && day <= 45) {
      lines.push({
        text: `Good news: [[summit]] pulled in from Q2 after their board approved budget early. Nina has a draft order form.`,
        cite: 'Close date change on Feb 5, buyer note from Feb 3.',
        tone: 'up',
      })
    }
    const crg = snapshot(dealById('corrigan')!, day, decisions)
    if (crg && day <= 45) {
      lines.push({
        text: `Amara pulled [[corrigan]] out of commit early, with the buyer’s own reason. That’s the behavior we want, so it may be worth saying so.`,
        cite: 'Rep note on Jan 30, confirmed by a buyer email.',
      })
    }
    if (lines.length === 1 && shown[0]) {
      lines.push({
        text: `Biggest change: [[${shown[0].dealId}]], ${shown[0].detail.toLowerCase()}.`,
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
        text: `${daysLeft(day)} days left. ${money(t.won)} closed, ${money(Math.max(0, gap))} to go. Thursday’s call was ${money(vpCallAt(day, decisions) ?? 0)}.`,
        cite: 'Closed-won this quarter, and the last call Maya submitted.',
      },
    ]
    // Closed loops come first: the brief shows only three lines until expanded.
    for (const d of decisions) {
      const deal = dealById(d.dealId)
      const outcomeDay = d.day + 6
      if (deal?.hero?.lever && day >= outcomeDay) {
        lines.push({
          text: `You acted on [[${d.dealId}]] ${day - d.day} days ago. ${deal.hero.lever.outcome}`,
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
        text: `First, ${money(quiet)} of commit has had no buyer reply in a month. Ask the managers which of it is real before Thursday.`,
        cite: 'Commit deals with no buyer email, call or meeting in 30 days.',
        tone: 'caution',
      })
    }
    if (queue.length) {
      lines.push({
        text: `Then the ${queue.length === 1 ? 'deal' : 'deals'} that need you: ${queue.map((q) => `[[${q.deal.id}]]`).join(', ')}. The managers have the rest.`,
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
        text: `At the week-5 call you said ${money(vpCallAt(31, decisions) ?? 0)}, the AI said ${money(commitOf(totals(31, decisions), 'ai'))} and the reps said ${money(commitOf(totals(31, decisions), 'rep'))}.`,
        cite: 'Calls as submitted on Thu Feb 4, against closed-won at quarter end.',
      },
      {
        text:
          decisions.length > 0
            ? `${countWord(decisions.length)} decision${decisions.length > 1 ? 's' : ''} in the last three weeks touched ${money(decisions.reduce((s, d) => s + (snapshot(dealById(d.dealId)!, QUARTER_DAYS, decisions)?.amount ?? 0), 0))} that closed. That’s the gap between a miss and the number.`
            : 'Three deals that needed a VP decision slipped to Q2. Each one had a clear lever in the last three weeks.',
        cite: 'Decisions log, with reasons, and the outcome of each deal.',
        tone: decisions.length ? 'up' : 'down',
      },
      {
        text: `I drafted the story for the CRO below. It leads with what we learned, not just what we hit.`,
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
