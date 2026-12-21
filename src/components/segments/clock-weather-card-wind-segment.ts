import { consume } from '@lit/context'
import type { HomeAssistant } from 'custom-card-helpers'
import type { TemplateResult } from 'lit'
import { html } from 'lit'
import { state } from 'lit/decorators.js'

import AbstractClockWeatherCardComponent from '@/components/abstract-clock-weather-card-components'
import { configContext, hassContext } from '@/context'
import hassService from '@/service/hass-service'
import logger from '@/service/logger'
import type { ResolvedConfig } from '@/types'
import { customElement } from '@/utils/custom-element'
import { formatWithUnit } from '@/utils/forecast-attributes'
import { formatNumber } from '@/utils/number'
import { windDirection } from '@/utils/wind'

/** Wind speed, gusts and direction of the weather entity, e.g. "5 / 12 mph NW". */
@customElement('clock-weather-card-wind-segment')
class ClockWeatherCardWindSegment extends AbstractClockWeatherCardComponent {
  @consume({ context: hassContext, subscribe: true }) @state() private hass!: HomeAssistant
  @consume({ context: configContext, subscribe: true }) @state() private config!: ResolvedConfig

  public render(): TemplateResult {
    const { entity } = this.config
    const number = (attribute: string): number | null => {
      const value = hassService.getEntityAttribute(this.hass, entity, attribute)
      return typeof value === 'number' && Number.isFinite(value) ? value : null
    }
    const speed = number('wind_speed')
    if (speed === null) {
      logger.warn(`Weather entity "${entity}" has no numeric wind_speed attribute`)
      return html``
    }
    const gust = number('wind_gust_speed')
    const format = (value: number): string => formatNumber(Math.round(value), this.config)
    const speeds = gust === null ? format(speed) : `${format(speed)} / ${format(gust)}`
    const direction = windDirection(hassService.getEntityAttribute(this.hass, entity, 'wind_bearing'))
    const text = formatWithUnit(speeds, hassService.getWeatherAttributeUnit(this.hass, entity, 'wind_speed'))
    return html`<span>${direction ? `${text} ${direction}` : text}</span>`
  }
}

export default ClockWeatherCardWindSegment
