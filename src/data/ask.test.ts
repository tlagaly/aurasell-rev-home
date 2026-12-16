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
      /^Why is \w+’s commit \$[\d.]+[MK] above the AI\?$/,
    )
  })

  it('answers every suggestion with sources', () => {
    for (const day of [10, 35, 71, 92])
      for (const s of suggestionsFor(day, [])) {
        const a = s.answer()
        expect(a.text.length).toBeGreaterThan(20)
        expect(a.sources.length).toBeGreaterThan(0)
      }
  })

  it('falls back to the closest suggested question for typed text', () => {
    const opts = suggestionsFor(71, [])
    expect(matchQuestion('how do we get to plan', opts)?.id).toBe('plan')
    expect(matchQuestion('weather tomorrow', opts)).toBeNull()
  })
})
