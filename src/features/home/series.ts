/** Line styles for each forecast caller, shared by the chart and its legend. */
export const SERIES = [
  { key: 'rep', label: 'Reps', color: 'var(--color-ink-3)', dash: '3 3', width: 1.5 },
  { key: 'manager', label: 'Managers', color: 'var(--color-steady)', width: 1.5 },
  { key: 'ai', label: 'AI', color: 'var(--color-ai)', width: 2 },
  { key: 'vp', label: 'Maya', color: 'var(--color-ink)', width: 2.25 },
] as const
