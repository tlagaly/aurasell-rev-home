/**
 * Domain model. Deals are event logs, not rows: every value on screen is computed
 * by replaying a deal's events up to "today". That is what lets the home show how
 * a number got where it is (principle 1, trajectory over snapshot).
 */

export type Category = 'commit' | 'best' | 'pipeline' | 'omit' | 'won' | 'lost'

export type Caller = 'rep' | 'manager' | 'ai' | 'vp'

export type Stage =
  'Discovery' | 'Evaluation' | 'Proposal' | 'Negotiation' | 'Closed Won' | 'Closed Lost'

export type Lever = 'exec-call' | 'discount' | 'legal' | 'intro'

export type SlipPattern = 'single-threaded' | 'gone-quiet' | 'procurement' | 'no-econ-buyer'

/** Day index from the first day of the quarter (day 0 = Monday of week 1). */
export type Day = number

interface EventBase {
  day: Day
  /** Who made the change, for "who moved what, when". */
  by: string
  /**
   * Closes the loop on VP decisions. true: only happens if the VP acted on this deal.
   * false: only happens if they did not. Undefined: always happens.
   */
  ifDecision?: boolean
}

export type DealEvent =
  | (EventBase & { type: 'created'; amount: number; stage: Stage; closeDay: Day })
  | (EventBase & { type: 'stage'; stage: Stage })
  | (EventBase & { type: 'amount'; amount: number })
  | (EventBase & { type: 'close'; closeDay: Day })
  | (EventBase & { type: 'call'; caller: Caller; category: Category; reason?: string })
  | (EventBase & { type: 'buyer'; tone: 'positive' | 'negative' | 'neutral'; text: string })

export interface Person {
  id: string
  name: string
  role: 'vp' | 'manager' | 'rep' | 'revops'
  team?: string
  managerId?: string
}

export interface Deal {
  id: string
  account: string
  /** Short description of what is being bought. */
  title: string
  ownerId: string
  industry: string
  events: DealEvent[]
  /** Hand-written deals the story depends on. */
  hero?: HeroInfo
}

export interface HeroInfo {
  /** One line the home can use when it talks about this deal. */
  headline: string
  pattern?: SlipPattern
  /** Where the VP's weight could change the outcome, if anywhere. */
  lever?: {
    kind: Lever
    label: string
    why: string
    /** A one-line reason the VP might give, used as the input's placeholder. */
    hint: string
    draft: string
    outcome: string
  }
  /** Why the AI's call differs from the rep's, with evidence. */
  aiReasoning?: string[]
}

/** A deal replayed up to a given day. */
export interface DealSnapshot {
  deal: Deal
  amount: number
  stage: Stage
  closeDay: Day
  calls: Record<Caller, { category: Category; reason?: string; day: Day; by: string } | undefined>
  /** Number of times the close date moved later. */
  slips: number
  lastBuyerSignal?: { day: Day; tone: 'positive' | 'negative' | 'neutral'; text: string }
  isOpen: boolean
}

export interface VpDecision {
  dealId: string
  lever: Lever
  day: Day
  reason: string
  /** How the VP shaped the move before sending: choices made and assumptions corrected. */
  shaped?: string[]
}
