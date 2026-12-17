import { describe, expect, it } from 'vitest'
import { QUOTA } from './calendar'
import { MOVE_SPECS, arcHeadline, landing, movesFor, unblocks } from './moves'
import type { VpDecision } from './types'

const BW: VpDecision = { dealId: 'brightwater', lever: 'exec-call', day: 71, reason: 'test' }

describe('moves', () => {
  it('only offers a move once its evidence exists', () => {
    expect(movesFor(35, [])).toHaveLength(0)
    expect(movesFor(50, []).map((m) => m.deal.id)).toEqual(['brightwater'])
    expect(movesFor(71, []).map((m) => m.deal.id)).toEqual(['halden', 'brightwater', 'orbital'])
  })

  it('drops a move once Maya has made it', () => {
    expect(movesFor(71, [BW]).map((m) => m.deal.id)).not.toContain('brightwater')
  })

  it('offers nothing after the quarter closes', () => {
    expect(movesFor(90, [])).toHaveLength(0)
  })

  it('shows the three week-11 moves as the gap between landing and plan', () => {
    const l = landing(71, [])
    expect(l.asIs).toBeLessThan(QUOTA)
    expect(l.withMoves).toBeGreaterThanOrEqual(QUOTA)
    // Parts are rounded to $100K before adding, so the page's numbers add up as written.
    expect(l.lift).toBe(Math.round(l.moves.reduce((s, m) => s + m.lift, 0) / 1e5) * 1e5)
    expect(l.withMoves).toBe(l.asIs + l.lift)
    expect(l.low).toBe(l.asIs - l.quiet)
  })

  it('says it in one sentence, with the part that needs Maya split out', () => {
    expect(arcHeadline(71, [])).toEqual({
      before: 'Landing at $13.0M. ',
      emph: 'Three moves',
      after: ' could add $1.0M, but $2.4M of commit has gone quiet.',
    })
    expect(arcHeadline(92, []).before).toMatch(/^The quarter closed at \$13\.0M/)
  })

  it('rebuilds the draft from the choices Maya makes', () => {
    const spec = MOVE_SPECS.orbital!
    const d = spec.draft({ discount: '10', term: '1y' }, { cc: null })
    expect(d).toContain('Approving 10% for Orbital Media, conditional')
    expect(d).toContain('Start there')
    expect(spec.draft({ discount: '15', term: '2y' }, { cc: 'Daniel' })).toContain('two-year term')
  })

  it('flags at least one weak piece of evidence on every move', () => {
    for (const spec of Object.values(MOVE_SPECS)) {
      expect(spec.assumptions.some((a) => a.shaky)).toBe(true)
    }
  })
  it('brings product in only when open deals wait on a feature, in the back half', () => {
    expect(unblocks(35, []).some((u) => u.tag === 'Product')).toBe(false)
    const p = unblocks(71, []).find((u) => u.tag === 'Product')!
    expect(p.dealIds.length).toBeGreaterThan(0)
    expect(p.title).toMatch(/wait on the NetSuite sync/)
    expect(unblocks(92, []).some((u) => u.tag === 'Product')).toBe(false)
  })
})
