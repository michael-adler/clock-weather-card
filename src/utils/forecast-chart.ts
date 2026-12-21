import type { ForecastChartColumn, TemperatureUnit } from '@/types'
import { type ColorStop, interpolateColor, toHex, toRgb } from '@/utils/gradient'
import { toCelsius } from '@/utils/temperature'

export const MISSING_TEMPERATURE = '--'

// Bars span 25-95% of the plot, so even the coldest hour leaves room for its label.
const MIN_HEIGHT_PERCENT = 25
const HEIGHT_RANGE_PERCENT = 70
const MISSING_HEIGHT_PERCENT = 16
// A range of at least 15°F keeps a mild day from looking like a heat wave.
const MIN_RANGE_FAHRENHEIT = 15
const CURRENT_DARKEN = 0.72
const LIGHT_TEXT = '#FFFFFF'
const DARK_TEXT = '#0B1523'

/** How many past hours lead the chart: a quarter of it, at most 4. */
export const chartPastHours = (count: number): number => Math.min(4, Math.floor(count * 0.25))

export interface ChartHour {
  label: string
  // In the configured unit.
  temperature: number | null
  isCurrent: boolean
}

export interface ChartStyle {
  unit: TemperatureUnit
  monochrome: boolean
  stops: ColorStop[]
  format: (temperature: number) => string
}

const darken = (color: string, factor: number): string => {
  const rgb = toRgb(color)
  return rgb ? toHex([rgb[0] * factor, rgb[1] * factor, rgb[2] * factor]) : color
}

const textColorOn = (color: string): string => {
  const rgb = toRgb(color)
  if (!rgb) return LIGHT_TEXT
  const brightness = (rgb[0] * 299 + rgb[1] * 587 + rgb[2] * 114) / 1000
  return brightness > 150 ? DARK_TEXT : LIGHT_TEXT
}

export function chartColumns(hours: ChartHour[], { unit, monochrome, stops, format }: ChartStyle): ForecastChartColumn[] {
  const known = hours.map(h => h.temperature)
    .filter((t): t is number => t !== null)
  const low = known.length ? Math.min(...known) : 0
  const high = known.length ? Math.max(...known) : 1
  const minRange = unit === '°F' ? MIN_RANGE_FAHRENHEIT : MIN_RANGE_FAHRENHEIT * 5 / 9
  const range = Math.max(minRange, high - low)
  // Centers the actual temperatures within the minimum range.
  const base = low - (range - (high - low)) / 2

  return hours.map(({ label, temperature, isCurrent }) => {
    if (temperature === null) {
      return {
        label,
        temperature: MISSING_TEMPERATURE,
        heightPercent: MISSING_HEIGHT_PERCENT,
        isCurrent,
        color: monochrome ? '#000000' : 'rgba(140, 140, 140, 0.4)',
        textColor: LIGHT_TEXT,
      }
    }
    const color = monochrome
      ? isCurrent ? 'rgba(0, 0, 0, 0.5)' : '#000000'
      : darken(interpolateColor(stops, toCelsius(temperature, unit)), isCurrent ? CURRENT_DARKEN : 1)
    return {
      label,
      temperature: format(temperature),
      heightPercent: Math.round((temperature - base) / range * HEIGHT_RANGE_PERCENT + MIN_HEIGHT_PERCENT),
      isCurrent,
      color,
      textColor: monochrome ? LIGHT_TEXT : textColorOn(color),
    }
  })
}
