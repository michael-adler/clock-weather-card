import { consume } from '@lit/context'
import type { HomeAssistant } from 'custom-card-helpers'
import type { PropertyValues, TemplateResult } from 'lit'
import { html, nothing } from 'lit'
import { property, state } from 'lit/decorators.js'
import type { DateTime } from 'luxon'

import AbstractClockWeatherCardComponent from '@/components/abstract-clock-weather-card-components'
import { configContext, hassContext } from '@/context'
import hassService from '@/service/hass-service'
import historyService from '@/service/history-service'
import iconsService from '@/service/icons-service'
import type { ResolvedConfig, TemperaturePoint, WeatherForecast } from '@/types'
import { AsyncValue } from '@/utils/async-value'
import { customElement } from '@/utils/custom-element'
import { ForecastFeed } from '@/utils/forecast-feed'
import { temperaturesAround } from '@/utils/hourly-temperatures'
import { minuteChanged } from '@/utils/luxon'
import { convertTemperature } from '@/utils/temperature'
import { temperatureTrend } from '@/utils/temperature-trend'

// The trend spans the two hours before and after the current one.
const HOURS_AROUND = 2

/** A thermometer showing whether the temperature is rising, falling or stable. */
@customElement('clock-weather-card-temperature-trend-segment')
class ClockWeatherCardTemperatureTrendSegment extends AbstractClockWeatherCardComponent {
  @consume({ context: hassContext, subscribe: true }) @state() private hass!: HomeAssistant
  @consume({ context: configContext, subscribe: true }) @state() private config!: ResolvedConfig
  @property({ attribute: false, hasChanged: minuteChanged }) public currentDate!: DateTime
  @state() private forecasts: WeatherForecast[] = []
  private readonly feed = new ForecastFeed()
  private readonly history = new AsyncValue<TemperaturePoint[]>(this)

  public connectedCallback(): void {
    super.connectedCallback()
    this._follow()
  }

  public disconnectedCallback(): void {
    super.disconnectedCallback()
    this.feed.close()
  }

  public willUpdate(changed: PropertyValues): void {
    if (changed.has('hass') || changed.has('config')) this._follow()
  }

  public render(): TemplateResult {
    const { entity, temperatureSensor, temperatureUnit, header } = this.config
    const source = temperatureSensor ?? entity
    const now = this.currentDate
    const hourStart = now.startOf('hour')
    const historyStart = hourStart.minus({ hours: HOURS_AROUND })
    const history = this.history.get(`${source}|${hourStart.toMillis()}|${temperatureUnit}`, () =>
      historyService.temperatures(this.hass, source, historyStart, hourStart, temperatureUnit)) ?? []
    const sourceUnit = hassService.getEntityAttributeString(this.hass, entity, 'temperature_unit')
    const hours = Array.from({ length: 2 * HOURS_AROUND + 1 }, (_, i) => historyStart.plus({ hours: i }))
    const temperatures = temperaturesAround(hours, now, {
      history,
      forecasts: this.forecasts,
      convertForecast: t => convertTemperature(t, sourceUnit, temperatureUnit),
      current: hassService.getCurrentTemperature(this.hass, entity, temperatureSensor, temperatureUnit),
    })
    // Changes below the shown precision don't count.
    const trend = temperatureTrend(temperatures, header.round_temperatures ? 0.5 : 0.1)
    const src = iconsService.getTemperatureTrendIcon(header.weather_icon_type, trend)
    return html`<img src=${src ?? nothing} alt=${trend} data-trend=${trend} />`
  }

  private _follow(): void {
    if (!this.isConnected || !this.hass || !this.config) return
    this.feed.follow(this.hass, this.config.entity, 'hourly', (forecasts) => { this.forecasts = forecasts })
  }
}

export default ClockWeatherCardTemperatureTrendSegment
