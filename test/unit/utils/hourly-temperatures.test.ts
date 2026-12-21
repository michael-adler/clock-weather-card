import { DateTime } from 'luxon'
import { describe, expect, it } from 'vitest'

import { forecastPerHour, latestPerHour, temperaturesAround } from '@/utils/hourly-temperatures'

const zone = 'Europe/Berlin'
const at = (iso: string): DateTime => DateTime.fromISO(iso, { zone })
const ms = (iso: string): number => at(iso)
  .toMillis()
const hours = (startIso: string, count: number): DateTime[] => Array.from({ length: count }, (_, i) => at(startIso)
  .plus({ hours: i }))

describe('latestPerHour', () => {
  it('takes the last reading up to the end of each hour and carries it forward', () => {
    const points = [
      { at: ms('2025-09-14T10:59:00'), temperature: 12 },
      { at: ms('2025-09-14T08:30:00'), temperature: 9 },
      { at: ms('2025-09-14T08:10:00'), temperature: 8 },
    ]
    expect(latestPerHour(points, hours('2025-09-14T07:00', 5)))
      .toEqual([null, 9, 9, 12, 12])
  })
})

describe('forecastPerHour', () => {
  it('matches entries to the hour they start in, converting them', () => {
    const forecasts = [
      { datetime: '2025-09-14T08:00:00+00:00', temperature: 20 },
      { datetime: '2025-09-14T09:00:00+00:00', temperature: null },
      { datetime: '2025-09-14T10:00:00+00:00', temperature: 22 },
    ]
    expect(forecastPerHour(forecasts, hours('2025-09-14T10:00', 3), t => t * 10))
      .toEqual([200, null, 220])
  })

  it('compares hours in the zone of the hours, which may be offset by half an hour', () => {
    const kolkata = (iso: string): DateTime => DateTime.fromISO(iso, { zone: 'Asia/Kolkata' })
    expect(forecastPerHour([{ datetime: '2025-09-14T08:30:00+00:00', temperature: 30 }], [kolkata('2025-09-14T14:00')], t => t))
      .toEqual([30])
  })

  it('handles no hours', () => {
    expect(forecastPerHour([{ datetime: '2025-09-14T08:00:00+00:00', temperature: 20 }], [], t => t))
      .toEqual([])
  })
})

describe('temperaturesAround', () => {
  const forecasts = [
    { datetime: '2025-09-14T08:00:00+02:00', temperature: 1 },
    { datetime: '2025-09-14T09:00:00+02:00', temperature: 2 },
    { datetime: '2025-09-14T10:00:00+02:00', temperature: 3 },
    { datetime: '2025-09-14T11:00:00+02:00', temperature: 4 },
  ]
  const history = [{ at: ms('2025-09-14T07:30:00'), temperature: 10 }]
  const now = at('2025-09-14T09:20')

  it('uses the recorded past, the live present and the forecasted future', () => {
    expect(temperaturesAround(hours('2025-09-14T07:00', 5), now, { history, forecasts, convertForecast: t => t, current: 20 }))
      .toEqual([10, 10, 20, 3, 4])
  })

  it('falls back to the forecast without recorded or live temperatures', () => {
    expect(temperaturesAround(hours('2025-09-14T07:00', 5), now, { history: [], forecasts, convertForecast: t => t, current: null }))
      .toEqual([null, 1, 2, 3, 4])
  })

  it('falls back to the recorded temperature for the current hour without a live one', () => {
    expect(temperaturesAround(hours('2025-09-14T09:00', 1), now, { history, forecasts: [], convertForecast: t => t, current: null }))
      .toEqual([10])
  })
})
