import { describe, expect, it } from 'vitest'
import { MANAGER_RECORDS, TRACK_RECORDS } from './calibration'
import { QUARTER_DAYS } from './calendar'
import { landing, movesFor, unblocks } from './moves'
import { Q2_NEED, layoutStops, q2Status, roadFor, stopRadius, type Stop } from './road'

describe('the road', () => {
  it('gives each manager a lane, with the moves that need Maya on the road', () => {
    const lanes = roadFor(71, [])
    expect(lanes.map((l) => l.name)).toEqual(['Priya', 'Daniel', 'Rosa', 'Sam'])
    const onRoad = lanes.flatMap((l) => l.stops.filter((s) => s.kind === 'move').map((s) => s.id))
    expect(onRoad.sort()).toEqual(
      movesFor(71, [])
        .map((m) => m.deal.id)
        .sort(),
    )
    for (const l of lanes)
      for (const s of l.stops) {
        expect(s.closeDay).toBeGreaterThanOrEqual(71)
        if (s.kind !== 'slipped') expect(s.closeDay).toBeLessThanOrEqual(QUARTER_DAYS)
        else expect(s.closeDay).toBeGreaterThan(QUARTER_DAYS)
      }
    // A deal that slipped out of the quarter stays on the page, past the finish line.
    expect(lanes.find((l) => l.name === 'Priya')!.stops.some((s) => s.id === 'kestrel')).toBe(true)
    // The lanes' quiet commit adds up to the headline's.
    expect(lanes.reduce((t, l) => t + l.quiet, 0)).toBe(landing(71, []).quiet)
  })

  it('marks a deal decided once Maya has acted on it', () => {
    const id = 'brightwater'
    const lanes = roadFor(71, [{ dealId: id, lever: 'exec-call', day: 71, reason: 'test' }])
    const stop = lanes.flatMap((l) => l.stops).find((s) => s.id === id)
    expect(stop?.kind).toBe('decided')
  })

  it('lays out a crowded lane so dots on the same day stand apart', () => {
    const stop = (i: number, kind: Stop['kind'], amount: number): Stop => ({
      id: `d${i}`,
      account: `Account${i} Inc`,
      rep: 'Rep',
      amount,
      closeDay: 80,
      kind,
    })
    const stops = [stop(0, 'move', 300_000), stop(1, 'commit', 50_000), stop(2, 'best', 50_000)]
    const placed = layoutStops(stops, (d) => (d - 71) * 40, 112)
    expect(placed.get('d0')).toEqual({ track: 0, label: 'above' })
    const tracks = stops.map((s) => placed.get(s.id)!.track)
    expect(new Set(tracks).size).toBe(3)
    const ys = stops.map((s, i) => ({ y: 56 + tracks[i]! * 18, r: stopRadius(s) }))
    for (let i = 0; i < ys.length; i++)
      for (let j = i + 1; j < ys.length; j++)
        expect(Math.abs(ys[i]!.y - ys[j]!.y)).toBeGreaterThanOrEqual(ys[i]!.r + ys[j]!.r)
  })
})

describe('coaching and Q2 on the road', () => {
  it('reads each manager’s call trend and flags only the one drifting high', () => {
    const lanes = roadFor(35, [])
    const by = Object.fromEntries(lanes.map((l) => [l.name, l.calls]))
    expect(by.Priya!.trend).toBe('closer')
    expect(by.Rosa!.trend).toBe('drifting')
    expect(by.Sam!.trend).toBe('swings')
    expect(lanes.filter((l) => l.calls.coach).map((l) => l.name)).toEqual(['Rosa'])
  })

  it('manager records average to the managers’ track record, quarter by quarter', () => {
    const mgr = TRACK_RECORDS.find((t) => t.caller === 'manager')!.errors
    const rows = Object.values(MANAGER_RECORDS)
    mgr.forEach((e, q) => {
      const avg = rows.reduce((t, r) => t + r[q]!, 0) / rows.length
      expect(avg).toBeCloseTo(e, 5)
    })
  })

  it('paces Q2 pipeline toward what each lane should carry into Apr 1', () => {
    expect(q2Status(Q2_NEED, QUARTER_DAYS).status).toBe('on pace')
    expect(q2Status(Q2_NEED * 0.5, QUARTER_DAYS).status).toBe('behind')
    expect(q2Status(Q2_NEED, 40).status).toBe('ahead')
    const sam = roadFor(35, []).find((l) => l.name === 'Sam')!
    expect(sam.q2.status).toBe('behind')
  })

  it('offers coaching off the road from the inspect phase, never before', () => {
    expect(unblocks(10, []).some((u) => u.tag === 'Coaching')).toBe(false)
    expect(unblocks(35, []).find((u) => u.tag === 'Coaching')?.who).toBe('Rosa')
  })
})

describe('disagreement on the road', () => {
  it('marks deals where the rep says commit and the AI does not, on the deal itself', () => {
    const stops = roadFor(35, []).flatMap((l) => l.stops)
    const bw = stops.find((s) => s.id === 'brightwater')
    expect(bw?.disputed).toBe(true)
    for (const s of stops.filter((x) => x.disputed)) expect(s.kind).not.toBe('commit')
  })
})
