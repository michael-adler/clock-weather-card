import { describe, expect, it } from 'vitest'

import { temperatureTrend } from '@/utils/temperature-trend'

describe('temperatureTrend', () => {
  it.each([
    [[10, 11, 12, 13, 14], 'rising'],
    [[14, 13, 12, 11, 10], 'falling'],
    [[10, 10.2, 10.4, 10.2, 10.3], 'stable'],
    // Only the ends count: a dip in between doesn't change a rise.
    [[10, 8, 9, 11, 12], 'rising'],
    [[10, 14, 13, 11, 10.4], 'stable'],
  ] as const)('reads %j as %s', (temperatures, expected) => {
    expect(temperatureTrend([...temperatures], 0.5))
      .toBe(expected)
  })

  it('skips unknown hours', () => {
    expect(temperatureTrend([null, 10, null, 12, null], 0.5))
      .toBe('rising')
  })

  it('is stable with fewer than two known temperatures', () => {
    expect(temperatureTrend([null, 10, null], 0.5))
      .toBe('stable')
    expect(temperatureTrend([], 0.5))
      .toBe('stable')
  })

  it('counts changes beyond the threshold only', () => {
    expect(temperatureTrend([10, 10.3], 0.5))
      .toBe('stable')
    expect(temperatureTrend([10, 10.3], 0.1))
      .toBe('rising')
    expect(temperatureTrend([10, 10.5], 0.5))
      .toBe('stable')
  })
})
