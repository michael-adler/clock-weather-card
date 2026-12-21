import type { HomeAssistant } from 'custom-card-helpers'
import type { HassEntityState } from 'home-assistant-js-websocket/dist/types.js'

import forecastSubscriptionService from '@/service/forecast-subscription-service'
import hassService from '@/service/hass-service'
import type { ForecastType, WeatherForecast } from '@/types'

/** One forecast subscription of a component, kept open until its key changes. */
export class ForecastFeed {
  private unsubscribe: (() => void) | null = null
  private key: string | null = null
  private failedEntityState: HassEntityState | null = null

  /** Whether the subscription for `key` is open, a failed one counting only until the entity's state changes, e.g. when its integration finished loading. */
  public isOpen(hass: HomeAssistant, entityId: string, key: string): boolean {
    return this.unsubscribe !== null && this.key === key && (!this.failedEntityState || this.failedEntityState === hass.states[entityId])
  }

  /** Replaces any open subscription. The listener receives null when subscribing failed. */
  public open(hass: HomeAssistant, entityId: string, forecastType: ForecastType, key: string, listener: (forecasts: WeatherForecast[] | null) => void): void {
    this.close()
    this.unsubscribe = forecastSubscriptionService.subscribe(hass, entityId, forecastType, (forecasts) => {
      if (!forecasts) this.failedEntityState = hass.states[entityId]
      listener(forecasts)
    })
    this.key = key
  }

  /** Follows the forecasts of `entityId` while it supports the type; the listener receives [] while there are none. */
  public follow(hass: HomeAssistant, entityId: string, forecastType: ForecastType, listener: (forecasts: WeatherForecast[]) => void): void {
    if (!hassService.supportsForecast(hass, entityId, forecastType)) {
      if (this.close()) listener([])
      return
    }
    const key = `${entityId}|${forecastType}`
    if (this.isOpen(hass, entityId, key)) return
    listener([])
    this.open(hass, entityId, forecastType, key, forecasts => listener(forecasts ?? []))
  }

  /** Returns whether a subscription was open. */
  public close(): boolean {
    const wasOpen = this.unsubscribe !== null
    this.unsubscribe?.()
    this.unsubscribe = null
    this.key = null
    this.failedEntityState = null
    return wasOpen
  }
}
