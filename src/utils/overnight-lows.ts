import { DateTime } from 'luxon'

import type { WeatherForecast } from '@/types'
import type { AggregatableForecast } from '@/utils/forecast-aggregation'

/**
 * Takes each day's high and condition from its daytime period and its low from the night before it, the overnight low.
 * Once last night has left the twice-daily forecast, today's low falls back to `todayLow`, e.g. the lowest temperature measured today.
 */
export const withOvernightLows = (daily: WeatherForecast[], twiceDaily: AggregatableForecast[], timeZone: string, todayLow: number | null, today: string): WeatherForecast[] => {
  const dateOf = (datetime: string): string => DateTime.fromISO(datetime, { zone: timeZone })
    .toISODate()!
  const periods = [...twiceDaily].sort((a, b) => DateTime.fromISO(a.datetime)
    .toMillis() - DateTime.fromISO(b.datetime)
    .toMillis())
  const days = new Map<string, { day: AggregatableForecast, night: AggregatableForecast | undefined }>()
  let lastNight: AggregatableForecast | undefined
  for (const period of periods) {
    if (period.is_daytime === false) lastNight = period
    else if (period.is_daytime === true && !days.has(dateOf(period.datetime))) days.set(dateOf(period.datetime), { day: period, night: lastNight })
  }
  return daily.map((forecast) => {
    const date = dateOf(forecast.datetime)
    const pair = days.get(date)
    const high = pair?.day.temperature
    const low = pair?.night?.temperature
    const fallbackLow = date === today && todayLow !== null ? todayLow : forecast.templow
    const paired = typeof high === 'number' && typeof low === 'number'
    return {
      ...forecast,
      condition: pair?.day.condition ?? forecast.condition,
      temperature: paired ? high : forecast.temperature,
      templow: paired ? low : fallbackLow,
    }
  })
}
