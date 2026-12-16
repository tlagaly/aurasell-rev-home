import { describe, expect, it } from 'vitest'
import { matchQuestion, suggestionsFor } from './ask'

describe('ask the data', () => {
  it('suggests questions written from the data, different in each phase', () => {
    const reset = suggestionsFor(10, []).map((s) => s.id)
    const inspect = suggestionsFor(35, []).map((s) => s.id)
    const close = suggestionsFor(71, []).map((s) => s.id)
    expect(reset).toContain('coverage')
    expect(inspect).toContain('changed')
    expect(close).toContain('plan')
    expect(suggestionsFor(35, [])[0]!.q).toMatch(
      /^Where do \w+’s team and the AI see \$[\d.]+[MK] of commit differently\?$/,
    )
  })

  it('answers every suggestion with sources', () => {
    for (const day of [10, 35, 71, 92])
      for (const s of suggestionsFor(day, [])) {
        const a = s.answer()
        expect(a.text.length).toBeGreaterThan(20)
        expect(a.sources.length).toBeGreaterThan(0)
        expect(['High', 'Medium', 'Low']).toContain(a.confidence)
      }
  })

  it('falls back to the closest suggested question for typed text', () => {
    const opts = suggestionsFor(71, [])
    expect(matchQuestion('how do we get to plan', opts)?.id).toBe('plan')
    expect(matchQuestion('weather tomorrow', opts)).toBeNull()
  })
  it('says what it can’t see instead of sounding sure', () => {
    const plan = suggestionsFor(71, [])
      .find((s) => s.id === 'plan')!
      .answer()
    expect(plan.gaps[0]?.text).toMatch(/could be high/)
    expect(plan.gaps[0]?.who).toBe('Kai in RevOps')
    expect(plan.confidence).not.toBe('High')
  })
})
