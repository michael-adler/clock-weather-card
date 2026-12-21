import { describe, expect, it } from 'vitest'

import { withOvernightLows } from '@/utils/overnight-lows'

describe('withOvernightLows', () => {
  const daily = [
    { datetime: '2025-09-14T00:00:00+02:00', condition: 'cloudy', temperature: 25, templow: 12 },
    { datetime: '2025-09-15T00:00:00+02:00', condition: 'cloudy', temperature: 24, templow: 11 },
    { datetime: '2025-09-16T00:00:00+02:00', condition: 'cloudy', temperature: 23, templow: 10 },
  ]

  it('takes the high and condition of the day and the low of the night before it', () => {
    const twiceDaily = [
      { datetime: '2025-09-14T18:00:00+02:00', is_daytime: false, condition: 'clear-night', temperature: 9 },
      { datetime: '2025-09-15T06:00:00+02:00', is_daytime: true, condition: 'sunny', temperature: 21 },
      { datetime: '2025-09-15T18:00:00+02:00', is_daytime: false, condition: 'rainy', temperature: 8 },
      { datetime: '2025-09-16T06:00:00+02:00', is_daytime: true, condition: null, temperature: 19 },
    ]
    expect(withOvernightLows(daily, twiceDaily, 'Europe/Berlin', null, '2025-09-14'))
      .toEqual([
        daily[0],
        { ...daily[1], condition: 'sunny', temperature: 21, templow: 9 },
        { ...daily[2], condition: 'cloudy', temperature: 19, templow: 8 },
      ])
  })

  it('sorts the periods by time and keeps the first daytime period of a date', () => {
    const twiceDaily = [
      { datetime: '2025-09-15T12:00:00+02:00', is_daytime: true, condition: 'rainy', temperature: 30 },
      { datetime: '2025-09-15T06:00:00+02:00', is_daytime: true, condition: 'sunny', temperature: 21 },
      { datetime: '2025-09-14T18:00:00+02:00', is_daytime: false, condition: 'clear-night', temperature: 9 },
    ]
    expect(withOvernightLows(daily, twiceDaily, 'Europe/Berlin', null, '2025-09-14')[1])
      .toMatchObject({ condition: 'sunny', temperature: 21, templow: 9 })
  })

  it('takes today\'s low from todayLow once last night has left the forecast', () => {
    const twiceDaily = [
      { datetime: '2025-09-14T06:00:00+02:00', is_daytime: true, condition: 'sunny', temperature: 26 },
    ]
    expect(withOvernightLows(daily, twiceDaily, 'Europe/Berlin', 7, '2025-09-14')[0])
      .toEqual({ ...daily[0], condition: 'sunny', temperature: 25, templow: 7 })
  })

  it('takes today\'s low from todayLow when today\'s daytime period has passed as well', () => {
    expect(withOvernightLows(daily, [], 'Europe/Berlin', 7, '2025-09-14'))
      .toEqual([{ ...daily[0], templow: 7 }, daily[1], daily[2]])
  })

  it('keeps the daily forecast without a twice-daily one or a measured low', () => {
    expect(withOvernightLows(daily, [], 'Europe/Berlin', null, '2025-09-14'))
      .toEqual(daily)
  })

  it('assigns periods to dates in the configured time zone', () => {
    const twiceDaily = [
      { datetime: '2025-09-14T20:00:00+00:00', is_daytime: false, condition: 'clear-night', temperature: 9 },
      // 23:00 UTC is already the 15th in Berlin.
      { datetime: '2025-09-14T23:00:00+00:00', is_daytime: true, condition: 'sunny', temperature: 21 },
    ]
    expect(withOvernightLows(daily, twiceDaily, 'Europe/Berlin', null, '2025-09-14')[1])
      .toMatchObject({ temperature: 21, templow: 9 })
  })
})
