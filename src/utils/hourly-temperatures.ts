import { DateTime } from 'luxon'

import type { TemperaturePoint, WeatherForecast } from '@/types'

/** The temperature of each hour: the last reading up to the end of that hour, or null before the first reading. */
export function latestPerHour(points: TemperaturePoint[], hours: DateTime[]): (number | null)[] {
  const sorted = [...points].sort((a, b) => a.at - b.at)
  return hours.map((hour) => {
    const end = hour.endOf('hour')
      .toMillis()
    let latest: number | null = null
    for (const point of sorted) {
      if (point.at > end) break
      latest = point.temperature
    }
    return latest
  })
}

/** The forecasted temperature of each hour, or null where the forecast has no entry starting in that hour. */
export function forecastPerHour(forecasts: WeatherForecast[], hours: DateTime[], convert: (temperature: number) => number): (number | null)[] {
  if (hours.length === 0) return []
  // Hours start at different instants in zones offset by a fraction of an hour, e.g. India.
  const zone = hours[0].zone
  const byHour = new Map<number, number>()
  for (const { datetime, temperature } of forecasts) {
    if (typeof temperature !== 'number') continue
    byHour.set(DateTime.fromISO(datetime, { zone })
      .startOf('hour')
      .toMillis(), convert(temperature))
  }
  return hours.map(hour => byHour.get(hour.startOf('hour')
    .toMillis()) ?? null)
}

export interface HourlySources {
  // Recorded temperatures up to the current hour.
  history: TemperaturePoint[]
  forecasts: WeatherForecast[]
  convertForecast: (temperature: number) => number
  // The live temperature, standing for the current hour.
  current: number | null
}

/** Past hours take the recorded temperature, the current hour the live one and later hours the forecast; each falls back to the forecast. */
export function temperaturesAround(hours: DateTime[], now: DateTime, { history, forecasts, convertForecast, current }: HourlySources): (number | null)[] {
  const currentHour = now.startOf('hour')
    .toMillis()
  const recorded = latestPerHour(history, hours)
  const forecasted = forecastPerHour(forecasts, hours, convertForecast)
  return hours.map((hour, i) => {
    const start = hour.startOf('hour')
      .toMillis()
    if (start < currentHour) return recorded[i] ?? forecasted[i]
    if (start === currentHour) return current ?? recorded[i] ?? forecasted[i]
    return forecasted[i]
  })
}
