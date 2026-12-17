/**
 * Track records from the last four quarters: each caller's week-6 commit vs what closed.
 * Positive means the call was above the result. Framed as a track record people can lean
 * on, not a leaderboard of who was wrong (principle 2).
 */
export interface TrackRecord {
  caller: 'rep' | 'manager' | 'ai' | 'vp'
  label: string
  /** Week-6 call vs actual, as a fraction, oldest first. */
  errors: number[]
  summary: string
}

export const PAST_QUARTERS = ['Q1 FY26', 'Q2 FY26', 'Q3 FY26', 'Q4 FY26']

export const TRACK_RECORDS: TrackRecord[] = [
  {
    caller: 'rep',
    label: 'Reps',
    errors: [0.17, 0.22, 0.14, 0.19],
    summary: 'Runs high. Week-6 calls have landed above the result four quarters running.',
  },
  {
    caller: 'manager',
    label: 'Managers',
    errors: [0.09, 0.12, 0.05, 0.08],
    summary: 'Closer, and still on the high side.',
  },
  {
    caller: 'ai',
    label: 'AI',
    errors: [-0.04, 0.05, 0.02, -0.03],
    summary: 'Within 5% for four quarters, missing both ways.',
  },
  {
    caller: 'vp',
    label: 'Maya',
    errors: [0.05, 0.07, 0.03, 0.04],
    summary: 'Within 7%, slightly optimistic.',
  },
]

/**
 * Each manager's week-6 call vs what closed, last four quarters, oldest first. Fictional. The
 * four average to the managers' row above, quarter by quarter. Shown in each lane as a
 * coaching signal: who could use help calling it, not who was wrong.
 */
export const MANAGER_RECORDS: Record<string, number[]> = {
  priya: [0.12, 0.1, 0.08, 0.06],
  daniel: [0.05, 0.09, 0.06, 0.08],
  rosa: [0.08, 0.11, 0.13, 0.16],
  sam: [0.11, 0.18, -0.07, 0.02],
}

export type CallTrend = 'closer' | 'steady' | 'drifting' | 'swings'

/** How a manager's calls are moving: the one-word read beside the dots. */
export function callTrend(errors: readonly number[]): CallTrend {
  const signs = new Set(errors.map((e) => Math.sign(e)))
  if (signs.has(1) && signs.has(-1)) return 'swings'
  const up = errors.every((e, i) => i === 0 || e >= errors[i - 1]!)
  const down = errors.every((e, i) => i === 0 || e <= errors[i - 1]!)
  if (down) return 'closer'
  if (up) return 'drifting'
  return 'steady'
}

/** Average miss across the quarters given. */
export const avgMiss = (errors: readonly number[]) =>
  errors.reduce((t, e) => t + e, 0) / (errors.length || 1)

/** Calls running high and getting higher: worth their time as a coach, before the next call. */
export const needsCoaching = (errors: readonly number[]) =>
  callTrend(errors) === 'drifting' && avgMiss(errors) >= 0.1

/** Last quarter's misses grouped by cause, for the Reset phase. */
export const LAST_QUARTER_SLIPS = [
  { cause: 'Single-threaded', count: 4, note: 'Only the champion was engaged at proposal.' },
  {
    cause: 'Went quiet after a good call',
    count: 4,
    note: 'Usually 10 or more days of silence after a demo.',
  },
  { cause: 'Legal or procurement surprise', count: 2, note: 'Both on liability terms.' },
]
