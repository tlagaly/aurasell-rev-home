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
