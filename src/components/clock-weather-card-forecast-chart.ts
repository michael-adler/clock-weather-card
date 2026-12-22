import '@/components/clock-weather-card-divider'

import type { TemplateResult } from 'lit'
import { html } from 'lit'

import AbstractForecastSection from '@/components/abstract-forecast-section'
import hassService from '@/service/hass-service'
import historyService from '@/service/history-service'
import type { SectionForecastType, TemperaturePoint } from '@/types'
import { AsyncValue } from '@/utils/async-value'
import { customElement } from '@/utils/custom-element'
import { chartColumns, chartPastHours } from '@/utils/forecast-chart'
import { normalizeGradient } from '@/utils/gradient'
import { temperaturesAround } from '@/utils/hourly-temperatures'
import { usesTwelveHourClock } from '@/utils/luxon'
import { formatNumber } from '@/utils/number'
import { convertTemperature } from '@/utils/temperature'

/** A column per hour, its height following the temperature: recorded for past hours, live for the current one, forecasted after. */
@customElement('clock-weather-card-forecast-chart')
class ClockWeatherCardForecastChart extends AbstractForecastSection {
  private readonly history = new AsyncValue<TemperaturePoint[]>(this)

  protected resolveForecastType(): SectionForecastType {
    return 'hourly'
  }

  protected resolveEntityId(): string {
    return this.config.forecast_chart.weather_entity
  }

  protected requiredAttribute(): string | null {
    return null
  }

  protected renderSkeleton(): TemplateResult {
    return html`
      <clock-weather-card-divider></clock-weather-card-divider>
      <div class="chart" aria-busy="true" style=${this._chartStyle()}>
        ${Array.from({ length: this.config.forecast_chart.count }, () => html`
          <div class="column">
            <div class="plot"><span class="skeleton skeleton--bar"></span></div>
            <span class="skeleton skeleton--time"></span>
          </div>
        `)}
      </div>
    `
  }

  protected renderForecast(entityId: string): TemplateResult {
    const { count, round_temperatures, monochrome, gradient } = this.config.forecast_chart
    const { temperatureUnit, temperatureSensor, locale } = this.config
    const now = this.currentDate
    const hourStart = now.startOf('hour')
    const pastHours = chartPastHours(count)
    const start = hourStart.minus({ hours: pastHours })
    const source = temperatureSensor ?? entityId
    const history = pastHours === 0
      ? []
      : this.history.get(`${source}|${start.toMillis()}|${hourStart.toMillis()}|${temperatureUnit}`, () =>
        historyService.temperatures(this.hass, source, start, hourStart, temperatureUnit)) ?? []
    const sourceUnit = hassService.getEntityAttributeString(this.hass, entityId, 'temperature_unit')
    const hours = Array.from({ length: count }, (_, i) => start.plus({ hours: i }))
    const temperatures = temperaturesAround(hours, now, {
      history,
      forecasts: this.forecasts,
      convertForecast: t => convertTemperature(t, sourceUnit, temperatureUnit),
      current: hassService.getCurrentTemperature(this.hass, entityId, temperatureSensor, temperatureUnit),
    })
    // Only the hour fits below a narrow column.
    const hourPattern = usesTwelveHourClock(locale) ? 'h' : 'H'
    const columns = chartColumns(
      hours.map((hour, i) => ({ label: hour.toFormat(hourPattern), temperature: temperatures[i], isCurrent: i === pastHours })),
      {
        unit: temperatureUnit,
        monochrome,
        stops: normalizeGradient(gradient),
        format: t => `${formatNumber(round_temperatures ? Math.round(t) : t, this.config)}°`,
      },
    )

    return html`
      <clock-weather-card-divider></clock-weather-card-divider>
      <div class="chart" style=${this._chartStyle()}>
        ${columns.map(column => html`
          <div class="column ${column.isCurrent ? 'column--current' : ''}">
            <div class="plot">
              <div class="bar" style="height: ${column.heightPercent}%; background: ${column.color}; color: ${column.textColor}">
                <span class="temperature">${column.temperature}</span>
              </div>
            </div>
            <span class="time">${column.label}</span>
          </div>
        `)}
      </div>
    `
  }

  private _chartStyle(): string {
    const { font_size } = this.config.forecast_chart
    return font_size ? `font-size: ${font_size}` : ''
  }
}

export default ClockWeatherCardForecastChart
