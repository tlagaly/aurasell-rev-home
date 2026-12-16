import { describe as suite, expect, it } from 'vitest'
import { dealById } from './dataset'
import { describe } from './describe'

suite('deal path', () => {
  it('reads newest first in plain sentences', () => {
    const path = describe(dealById('kestrel')!.events, 50)
    expect(path[0]!.day).toBeGreaterThanOrEqual(path.at(-1)!.day)
    expect(path.some((p) => p.kind === 'slip' && p.text.includes('moved the close date'))).toBe(
      true,
    )
  })
  it('marks an upsize as up', () => {
    const path = describe(dealById('brightwater')!.events, 40)
    expect(path.find((p) => p.kind === 'amount')).toMatchObject({ tone: 'up' })
  })
})
