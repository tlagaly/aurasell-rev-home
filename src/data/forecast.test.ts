import { describe, expect, it } from 'vitest'
import { QUARTER_DAYS, QUOTA, phaseOf, lastForecastCall } from './calendar'
import { DEALS } from './dataset'
import { changesBetween, commitOf, totals, vpCallAt } from './forecast'
import { snapshot } from './replay'
import type { VpDecision } from './types'

const ALL_DECISIONS: VpDecision[] = [
  { dealId: 'brightwater', lever: 'exec-call', day: 71, reason: 'test' },
  { dealId: 'orbital', lever: 'discount', day: 71, reason: 'test' },
  { dealId: 'halden', lever: 'legal', day: 71, reason: 'test' },
]

describe('calendar', () => {
  it('maps days to the drum beat', () => {
    expect(phaseOf(0)).toBe('reset')
    expect(phaseOf(35)).toBe('inspect')
    expect(phaseOf(71)).toBe('close')
    expect(phaseOf(QUARTER_DAYS + 1)).toBe('account')
  })
  it('finds the last Thursday forecast call', () => {
    expect(lastForecastCall(35)).toBe(31)
    expect(lastForecastCall(32)).toBe(31)
  })
})

describe('dataset', () => {
  it('is deterministic', () => {
    expect(DEALS.length).toBeGreaterThan(100)
    expect(DEALS.map((d) => d.account)).toEqual(DEALS.map((d) => d.account))
  })
  it('has sorted events', () => {
    for (const d of DEALS)
      for (let i = 1; i < d.events.length; i++)
        expect(d.events[i]!.day).toBeGreaterThanOrEqual(d.events[i - 1]!.day)
  })
})

describe('closed loop', () => {
  it('misses quota without the VP decisions and hits it with them', () => {
    const without = totals(QUARTER_DAYS).won
    const withD = totals(QUARTER_DAYS, ALL_DECISIONS).won
    expect(without).toBeLessThan(QUOTA)
    expect(withD).toBeGreaterThanOrEqual(QUOTA)
  })
  it('only applies follow-up events after a decision', () => {
    expect(
      snapshot(
        DEALS.find((d) => d.id === 'brightwater')!,
        86,
      )!.stage,
    ).not.toBe('Closed Won')
    expect(
      snapshot(
        DEALS.find((d) => d.id === 'brightwater')!,
        86,
        ALL_DECISIONS,
      )!.stage,
    ).toBe('Closed Won')
  })
})

describe('what changed', () => {
  it('surfaces the hero movements between the call and the Monday brief', () => {
    const { shown } = changesBetween(31, 35)
    const ids = shown.map((c) => c.dealId)
    expect(ids).toContain('brightwater')
    expect(ids).toContain('summit')
  })
  it('tells the calibration story at week 6: reps high, AI close to the result', () => {
    const wk6 = totals(35)
    const end = totals(QUARTER_DAYS).won
    expect(commitOf(wk6, 'rep')).toBeGreaterThan(end * 1.1)
    expect(Math.abs(commitOf(wk6, 'ai') - end) / end).toBeLessThan(0.05)
    expect(vpCallAt(2)).toBeNull()
  })
})
