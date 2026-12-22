import type { HomeAssistant } from 'custom-card-helpers'
import { describe, expect, it } from 'vitest'

import type { ClockWeatherCardConfig } from '@/types'
import { resolveConfig } from '@/utils/config'
import { DEFAULT_GRADIENT } from '@/utils/gradient'

const hass = {
  language: 'de',
  config: { time_zone: 'Europe/Berlin' },
  states: Object.fromEntries(['weather.home', 'weather.strip', 'weather.list', 'sun.sun'].map(id => [id, { state: 'ok' }])),
} as unknown as HomeAssistant

const config = (overrides: Partial<ClockWeatherCardConfig> = {}): ClockWeatherCardConfig => ({
  type: 'custom:clock-weather-card',
  entity: 'weather.home',
  ...overrides,
})

// Options of this fork, tested apart from config.test.ts so merges from upstream don't conflict.
describe('resolveConfig with fork options', () => {
  it('turns the chart monochrome with the card-wide monochrome icons and lets it override rounding', () => {
    const resolved = resolveConfig(config({
      weather_icon_type: 'monochrome',
      round_temperatures: false,
      sections: { forecast_chart: { hide: false, count: 11, beside_list: true, weather_entity: 'weather.list', round_temperatures: true, font_size: '1.5rem' } },
    }), hass)

    expect(resolved.forecast_chart)
      .toEqual({ hide: false, count: 11, beside_list: true, weather_entity: 'weather.list', round_temperatures: true, font_size: '1.5rem', gradient: DEFAULT_GRADIENT, monochrome: true })
  })

  it.each([
    [{ forecast_chart: { count: 0 } }, 'sections.forecast_chart.count'],
    [{ forecast_chart: { font_size: 'big' } }, 'sections.forecast_chart.font_size'],
    [{ forecast_chart: { beside_list: 'yes' } }, 'sections.forecast_chart.beside_list'],
    [{ forecast_chart: { weather_entity: 'weather.missing' } }, 'weather.missing'],
    [{ forecast_chart: { gradient: { 0: 'blue' } } }, 'sections.forecast_chart.gradient'],
    [{ forecast_list: { hide_bar: 1 } }, 'sections.forecast_list.hide_bar'],
    [{ forecast_list: { overnight_lows: true, forecast_type: 'hourly' } }, 'sections.forecast_list.overnight_lows'],
    [{ header: { rows: [{ column: 0, segments: [] }] } }, 'sections.header.rows[0].column'],
    [{ header: { rows: [{ column: 1.5, segments: [] }] } }, 'sections.header.rows[0].column'],
  ])('rejects the invalid option in %j', (sections, path) => {
    expect(() => resolveConfig(config({ sections } as unknown as Partial<ClockWeatherCardConfig>), hass))
      .toThrow(path)
  })

  it('accepts the wind and temperature_trend segments in header columns', () => {
    const rows = [
      { segments: [{ type: 'weather' as const, attribute: 'temperature' }, { type: 'temperature_trend' as const }] },
      { column: 2, segments: [{ type: 'wind' as const }] },
    ]
    expect(resolveConfig(config({ sections: { header: { rows } } }), hass).header.rows)
      .toEqual(rows)
  })
})
