/**
 * The quarter calendar and the drum beat. Q1 FY27 runs 13 weeks from Monday 4 Jan 2027.
 * Phases follow the principles doc: Reset weeks 1-3, Inspect 4-9, Close 10-13, Account after.
 */
import type { Day } from './types'

export const QUARTER_LABEL = 'Q1 FY27'
export const QUARTER_START = new Date(Date.UTC(2027, 0, 4))
export const QUARTER_DAYS = 86 // day 86 is Wed 31 Mar 2027
export const LAST_DAY: Day = 98 // the scrubber runs ~10 days past quarter end
export const QUOTA = 14_000_000

export type Phase = 'reset' | 'inspect' | 'close' | 'account'

export const PHASES: { id: Phase; label: string; weeks: string; asks: string; cue: string }[] = [
  {
    id: 'reset',
    label: 'Reset',
    weeks: 'Weeks 1-3',
    asks: 'What did we learn, and is there enough pipeline?',
    cue: 'Learn and refill',
  },
  {
    id: 'inspect',
    label: 'Inspect',
    weeks: 'Weeks 4-9',
    asks: 'What changed, and where do my managers need help?',
    cue: 'Find what changed',
  },
  {
    id: 'close',
    label: 'Close',
    weeks: 'Weeks 10-13',
    asks: 'Which deals can I personally help land?',
    cue: 'Help land it',
  },
  {
    id: 'account',
    label: 'Account',
    weeks: 'After quarter end',
    asks: 'What happened, and how do I tell it upward?',
    cue: 'Tell the story',
  },
]

export function weekOf(day: Day): number {
  return Math.min(13, Math.floor(day / 7) + 1)
}

export function phaseOf(day: Day): Phase {
  if (day > QUARTER_DAYS) return 'account'
  const w = weekOf(day)
  if (w <= 3) return 'reset'
  if (w <= 9) return 'inspect'
  return 'close'
}

/** First day of each phase, used by the scrubber's tick marks. */
export const PHASE_START: Record<Phase, Day> = { reset: 0, inspect: 21, close: 63, account: 87 }

export function dateOf(day: Day): Date {
  return new Date(QUARTER_START.getTime() + day * 86_400_000)
}

const fmtShort = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
})
const fmtWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' })

export function formatDay(day: Day): string {
  return fmtShort.format(dateOf(day))
}

export function weekdayOf(day: Day): string {
  return fmtWeekday.format(dateOf(day))
}

export function daysLeft(day: Day): number {
  return Math.max(0, QUARTER_DAYS - day)
}

/** Forecast calls happen Thursdays. Returns the most recent call day strictly before `day`. */
export function lastForecastCall(day: Day): Day {
  // day 3 is the first Thursday
  const d = day - 1
  if (d < 3) return 0
  return d - ((d - 3) % 7)
}
