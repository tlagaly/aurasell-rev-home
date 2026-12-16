/**
 * Ask the data. The home never opens on an empty chat: it suggests the few questions worth
 * asking today, written from Maya's own numbers and the phase of the quarter. In the product
 * an LLM answers over the same sources; here the answers are computed from the fictional data.
 */
import { decisionQueue } from './brief'
import { LAST_QUARTER_SLIPS, TRACK_RECORDS } from './calibration'
import { QUARTER_DAYS, QUOTA, formatDay, lastForecastCall, phaseOf } from './calendar'
import { DEALS } from './dataset'
import {
  changesBetween,
  commitOf,
  coverage,
  dataHealth,
  quietDays,
  snapshots,
  totals,
  vpCallAt,
} from './forecast'
import { landing } from './moves'
import { firstName, managerOf } from './people'
import { snapshot } from './replay'
import type { Day, DealSnapshot, VpDecision } from './types'
import { countWord, money } from '../lib/format'

export interface Gap {
  /** What the AI can't see, or can't vouch for, said plainly. */
  text: string
  /** Who could fill it in. */
  who?: string
}

export interface Answer {
  /** Plain sentences. [[dealId]] renders as a link to the deal. */
  text: string
  sources: string[]
  /** How sure the answer is, given the gaps. */
  confidence: 'High' | 'Medium' | 'Low'
  gaps: Gap[]
}

/** Stale deals behind an answer become gaps with a person to ask, not silent guesses. */
function staleGaps(ids: string[], day: Day): Gap[] {
  return ids
    .map((id) => DEALS.find((d) => d.id === id)!)
    .map((d) => ({ d, q: quietDays(d, day) }))
    .filter(({ q }) => q >= 14)
    .slice(0, 2)
    .map(({ d, q }) => ({
      text: `No activity logged on [[${d.id}]] in ${q} days. This may be out of date.`,
      who: firstName(d.ownerId),
    }))
}

const sure = (gaps: Gap[], base: Answer['confidence'] = 'High'): Answer['confidence'] =>
  gaps.length === 0 ? base : gaps.length === 1 && base === 'High' ? 'Medium' : 'Low'

export interface Suggestion {
  id: string
  q: string
  answer: () => Answer
}

const list = (ids: string[]) =>
  ids.length <= 1
    ? ids.map((i) => `[[${i}]]`).join('')
    : `${ids
        .slice(0, -1)
        .map((i) => `[[${i}]]`)
        .join(', ')} and [[${ids.at(-1)}]]`

/** Where a manager's commit runs ahead of the AI's, biggest first. */
export function managerGaps(day: Day, decisions: readonly VpDecision[]) {
  const by = new Map<string, { name: string; gap: number; deals: DealSnapshot[] }>()
  for (const s of snapshots(Math.min(day, QUARTER_DAYS), decisions)) {
    if (!s.isOpen || s.closeDay > QUARTER_DAYS) continue
    if (s.calls.manager?.category !== 'commit' || s.calls.ai?.category === 'commit') continue
    const name = managerOf(s.deal.ownerId).name.split(' ')[0]!
    const g = by.get(name) ?? { name, gap: 0, deals: [] }
    g.gap += s.amount
    g.deals.push(s)
    by.set(name, g)
  }
  return [...by.values()]
    .map((g) => ({ ...g, deals: g.deals.sort((a, b) => b.amount - a.amount) }))
    .sort((a, b) => b.gap - a.gap)
}

export function suggestionsFor(day: Day, decisions: readonly VpDecision[]): Suggestion[] {
  const phase = phaseOf(day)
  const out: Suggestion[] = []

  if (phase === 'reset') {
    out.push({
      id: 'coverage',
      q: `Is there enough pipeline to make ${money(QUOTA)}?`,
      answer: () => {
        const c = coverage(day, decisions)
        return {
          text: `${money(c.thisQ)} is open against ${money(c.remaining)} still to close. That’s ${c.thisRatio.toFixed(1)}x coverage, and past quarters needed about 2.5x. ${c.thisRatio < 2.5 ? 'It’s thin, so pipeline is the thing to push in the next three weeks.' : 'That’s enough to start.'}`,
          sources: [
            'Open opportunities closing this quarter, CRM, this morning',
            'Coverage at week 2 in the last four quarters',
          ],
          confidence: 'Medium',
          gaps: [
            {
              text: 'Early-stage deals often have placeholder amounts and close dates, so coverage may read high.',
              who: 'the managers',
            },
          ],
        }
      },
    })
    out.push({
      id: 'slips',
      q: 'What sank the deals that slipped last quarter?',
      answer: () => ({
        text: LAST_QUARTER_SLIPS.map((s) => `${s.cause}: ${s.count} deals. ${s.note}`).join(' '),
        sources: ['Q4 FY26 slipped deals, grouped by buyer evidence at the time of the slip'],
        confidence: 'Medium',
        gaps: [
          {
            text: 'Two of the slips had no loss reason logged, so they’re grouped by my best read.',
          },
        ],
      }),
    })
    out.push({
      id: 'calls',
      q: 'Whose forecast calls can I trust?',
      answer: () => ({
        text: TRACK_RECORDS.map((r) => `${r.label}: ${r.summary}`).join(' '),
        sources: ['Week-6 calls against the result, Q1 FY26 to Q4 FY26'],
        confidence: 'High',
        gaps: [],
      }),
    })
    return out
  }

  if (phase === 'account') {
    const end = totals(QUARTER_DAYS, decisions)
    out.push({
      id: 'miss',
      q:
        end.won >= QUOTA
          ? `What put us over ${money(QUOTA)}?`
          : `Why did we land $${((QUOTA - end.won) / 1e6).toFixed(1)}M short?`,
      answer: () => {
        // Same rule as the story draft: in commit at the Feb 4 call, not won by Mar 31.
        const slipped = DEALS.map((d) => ({
          d,
          a: snapshot(d, 31, decisions),
          b: snapshot(d, QUARTER_DAYS, decisions),
        }))
          .filter(
            ({ a, b }) =>
              a &&
              b &&
              a.closeDay <= QUARTER_DAYS &&
              a.calls.manager?.category === 'commit' &&
              (b.stage !== 'Closed Won' || b.closeDay > QUARTER_DAYS),
          )
          .sort((x, y) => y.a!.amount - x.a!.amount)
        const open = decisionQueue(QUARTER_DAYS, decisions).map((q) => q.deal.id)
        return {
          text: `${countWord(slipped.length)} deals worth ${money(slipped.reduce((t, x) => t + x.a!.amount, 0))} were in commit on Feb 4 and didn’t close by Mar 31. The biggest were ${list(slipped.slice(0, 3).map((x) => x.d.id))}.${open.length ? ` ${list(open)} needed a VP move that wasn’t made.` : ' Every deal that needed a VP move got one.'}`,
          sources: ['Commit on Thu Feb 4 against closed-won at Mar 31', 'Decisions log'],
          confidence: 'Medium',
          gaps: [
            {
              text: 'Loss reasons are missing on some slipped deals, so “why” is partly my read.',
              who: 'the managers',
            },
          ],
        }
      },
    })
    out.push({
      id: 'closest',
      q: 'Whose week-5 call was closest?',
      answer: () => {
        const wk = totals(31, decisions)
        const calls = [
          ['Maya', vpCallAt(31, decisions) ?? 0],
          ['The AI', commitOf(wk, 'ai')],
          ['The managers', commitOf(wk, 'manager')],
          ['The reps', commitOf(wk, 'rep')],
        ] as const
        const ranked = [...calls].sort(
          (a, b) => Math.abs(a[1] - end.won) - Math.abs(b[1] - end.won),
        )
        return {
          text: `${ranked[0]![0]} called ${money(ranked[0]![1])} against ${money(end.won)} closed. ${ranked.at(-1)![0]} were furthest off at ${money(ranked.at(-1)![1])}.`,
          sources: ['Calls as submitted on Thu Feb 4', 'Closed-won at quarter end'],
          confidence: 'High',
          gaps: [],
        }
      },
    })
    return out
  }

  // Inspect and close: the gap between a team's call and the AI is the question worth asking.
  const gaps = managerGaps(day, decisions)
  if (gaps[0]) {
    const g = gaps[0]
    out.push({
      id: 'gap',
      q: `Where do ${g.name}’s team and the AI see ${money(g.gap)} of commit differently?`,
      answer: () => {
        const shown = g.deals.slice(0, 3)
        const gaps: Gap[] = [
          ...staleGaps(
            shown.map((s) => s.deal.id),
            day,
          ),
          ...(shown.some((s) => !s.calls.ai?.reason)
            ? [
                {
                  text: `I can’t see why ${g.name}’s team called some of these commit. No note was logged.`,
                  who: g.name,
                },
              ]
            : []),
        ]
        return {
          text: `${countWord(g.deals.length)} deal${g.deals.length > 1 ? 's' : ''} on ${g.name}’s team ${g.deals.length > 1 ? 'are' : 'is'} in commit where the AI is less sure. Either could be right: the team may know things the AI can’t see. ${g.deals
            .slice(0, 3)
            .map(
              (s) =>
                `[[${s.deal.id}]] (${money(s.amount)}): ${s.calls.ai?.reason ?? `the AI has it at ${s.calls.ai?.category === 'best' ? 'best case' : 'pipeline'}.`}`,
            )
            .join(' ')}`,
          sources: ['Manager and AI forecast categories, today', 'AI reasoning on each deal'],
          confidence: sure(gaps),
          gaps,
        }
      },
    })
  }

  if (phase === 'inspect') {
    const since = lastForecastCall(day)
    out.push({
      id: 'changed',
      q: `What moved since the ${formatDay(since)} call?`,
      answer: () => {
        const { shown, heldBack } = changesBetween(since, day, decisions)
        const net = shown.reduce((t, c) => t + c.impact, 0)
        return {
          text: shown.length
            ? `${countWord(shown.length)} changes that matter, ${net >= 0 ? '+' : '−'}${money(Math.abs(net))} to the managers’ commit. ${shown
                .slice(0, 3)
                .map((c) => `[[${c.dealId}]]: ${c.detail.split(': ')[0]!.toLowerCase()}.`)
                .join(' ')}${heldBack ? ` ${countWord(heldBack)} small changes held back.` : ''}`
            : 'Nothing material has moved since the call.',
          sources: [`Every commit change from ${formatDay(since)} to ${formatDay(day)}`],
          confidence: 'High',
          gaps: [
            {
              text: 'This only sees changes logged in the CRM. Anything said on a call but not entered is missing.',
            },
          ],
        }
      },
    })
  } else {
    const l = landing(day, decisions)
    out.push({
      id: 'plan',
      q: `What gets us from ${money(l.asIs)} to plan?`,
      answer: () => {
        const stale = dataHealth(day, decisions).filter((h) => h.issue.startsWith('In commit'))
        const staleValue = stale.reduce(
          (t, h) =>
            t + (snapshots(day, decisions).find((s) => s.deal.id === h.dealId)?.amount ?? 0),
          0,
        )
        const gaps: Gap[] = stale.length
          ? [
              {
                text: `${countWord(stale.length)} commit deals worth ${money(staleValue)} have no buyer activity in a month, so the landing could be high by up to that much.`,
                who: 'Kai in RevOps',
              },
            ]
          : []
        return {
          text: l.moves.length
            ? `${countWord(l.moves.length)} moves worth ${money(l.lift)}: ${list(l.moves.map((m) => m.deal.id))}. Made together, they land the quarter at ${money(l.withMoves)}${l.withMoves >= QUOTA ? ', above plan.' : `, still ${money(QUOTA - l.withMoves)} short.`}`
            : `No VP moves are open. The landing is ${money(l.asIs)} against a ${money(QUOTA)} plan.`,
          sources: [
            'AI forecast today',
            'Deals where the next step needs VP authority or an exec contact',
          ],
          confidence: sure(gaps),
          gaps,
        }
      },
    })
  }

  out.push({
    id: 'quiet',
    q: 'Which commit deals look like last quarter’s slips?',
    answer: () => {
      const quiet = dataHealth(day, decisions)
        .filter((h) => h.issue.startsWith('In commit'))
        .slice(0, 3)
      return {
        text: quiet.length
          ? `${list(quiet.map((h) => h.dealId))} ${quiet.length > 1 ? 'have' : 'has'} had no buyer activity for a month or more. Going quiet after a good call was behind four of last quarter’s slips.`
          : 'None right now. Every commit deal has recent buyer activity.',
        sources: ['Email and calendar activity on commit deals', 'Q4 FY26 slip analysis'],
        confidence: 'Medium',
        gaps: [
          {
            text: 'Quiet in the CRM isn’t always quiet with the buyer. Texts and calls from a rep’s phone don’t show up here.',
            who: quiet[0]
              ? firstName(DEALS.find((d) => d.id === quiet[0]!.dealId)!.ownerId)
              : undefined,
          },
        ],
      }
    },
  })
  return out
}

const STOP = new Set([
  'the',
  'a',
  'an',
  'is',
  'are',
  'what',
  'why',
  'which',
  'who',
  'how',
  'to',
  'of',
  'on',
  'in',
  'my',
  'we',
  'i',
  'it',
  'do',
  'does',
  'did',
  'and',
  'for',
  'there',
])

/** Free text falls back to the closest suggested question. The product would ask the model. */
export function matchQuestion(text: string, options: Suggestion[]): Suggestion | null {
  const words = (s: string) =>
    s
      .toLowerCase()
      .replace(/[^a-z0-9’' ]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP.has(w))
  const want = new Set(words(text))
  let best: Suggestion | null = null
  let score = 0
  for (const o of options) {
    const s = words(o.q).filter((w) => want.has(w)).length
    if (s > score) {
      best = o
      score = s
    }
  }
  return best
}
