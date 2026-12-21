import { describe, expect, it } from 'vitest'

import { windDirection } from '@/utils/wind'

describe('windDirection', () => {
  it.each([
    [0, 'N'],
    [11, 'N'],
    [12, 'NNE'],
    [45, 'NE'],
    [180, 'S'],
    [315, 'NW'],
    [349, 'N'],
    [360, 'N'],
    [-45, 'NW'],
    [720 + 90, 'E'],
    ['270', 'W'],
  ])('maps the bearing %s to %s', (bearing, expected) => {
    expect(windDirection(bearing))
      .toBe(expected)
  })

  it('keeps a compass point an integration reports as text', () => {
    expect(windDirection(' SW '))
      .toBe('SW')
  })

  it.each([null, undefined, '', '  ', Number.NaN, {}])('gives no direction for %j', (bearing) => {
    expect(windDirection(bearing))
      .toBeNull()
  })
})
