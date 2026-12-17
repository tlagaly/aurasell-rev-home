import { describe, expect, it } from 'vitest'
import { PHASES } from './calendar'
import { quarterHealth, WEIGHTS } from './health'

describe('quarter health', () => {
  it('weights add to one in every phase', () => {
    for (const p of PHASES) {
      const sum = Object.values(WEIGHTS[p.id]).reduce((a, b) => a + b, 0)
      expect(sum).toBeCloseTo(1)
    }
  })

  it('leans on what the phase is about', () => {
    expect(quarterHealth(10, []).parts[0]!.id).toBe('pipeline')
    expect(quarterHealth(35, []).parts[0]!.id).toBe('data')
    expect(quarterHealth(71, []).parts[0]!.id).toBe('progress')
    expect(quarterHealth(92, []).parts[0]!.id).toBe('calls')
  })

  it('stays between 0 and 100 across the quarter', () => {
    for (let d = 0; d <= 95; d += 5) {
      const h = quarterHealth(d, [])
      expect(h.score).toBeGreaterThanOrEqual(0)
      expect(h.score).toBeLessThanOrEqual(100)
    }
  })
})
