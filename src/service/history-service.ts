import type { HomeAssistant } from 'custom-card-helpers'
import type { DateTime } from 'luxon'

import hassService from '@/service/hass-service'
import logger from '@/service/logger'
import type { TemperaturePoint, TemperatureUnit } from '@/types'
import { toDisplayTemperature } from '@/utils/temperature'

// Compressed states: "s" the state, "a" the attributes (absent without attributes), "lu" the last update in epoch seconds.
interface HistoryState {
  s: string
  a?: Record<string, unknown>
  lu: number
}

// Past hours never change, so a handful of ranges covers every section and segment asking within the hour.
const MAX_CACHED_RANGES = 16

class HistoryService {
  private readonly cache = new Map<string, Promise<TemperaturePoint[]>>()

  /** Recorded temperatures of a temperature sensor or weather entity, in `unit`. Resolves empty when the recorder has none or the call failed. */
  public temperatures(hass: HomeAssistant, entityId: string, start: DateTime, end: DateTime, unit: TemperatureUnit): Promise<TemperaturePoint[]> {
    const key = `${entityId}|${start.toMillis()}|${end.toMillis()}|${unit}`
    const cached = this.cache.get(key)
    if (cached) return cached

    const isWeather = entityId.startsWith('weather.')
    // History states carry no unit without attributes; the entity's unit rarely changes, so its current one applies.
    const sourceUnit = hassService.getEntityAttributeString(hass, entityId, isWeather ? 'temperature_unit' : 'unit_of_measurement')
    const points = this.fetch(hass, entityId, start, end, isWeather)
      .then(states => states.flatMap((state) => {
        const value = isWeather ? state.a?.temperature : state.s
        const temperature = toDisplayTemperature(value, sourceUnit, unit)
        return temperature === null ? [] : [{ at: state.lu * 1000, temperature }]
      }))
      .then((points) => {
        logger.debug(`Received ${points.length} recorded temperatures`, entityId)
        return points
      })
      .catch((e: unknown) => {
        logger.error(`Error fetching the temperature history of "${entityId}"`, e)
        this.cache.delete(key)
        return []
      })

    this.cache.set(key, points)
    if (this.cache.size > MAX_CACHED_RANGES) this.cache.delete(this.cache.keys()
      .next().value!)
    return points
  }

  private async fetch(hass: HomeAssistant, entityId: string, start: DateTime, end: DateTime, withAttributes: boolean): Promise<HistoryState[]> {
    const response = await hass.callWS<Record<string, HistoryState[] | undefined>>({
      type: 'history/history_during_period',
      start_time: start.toISO(),
      end_time: end.toISO(),
      entity_ids: [entityId],
      // A weather entity's temperature is an attribute, and attribute changes don't count as significant.
      significant_changes_only: false,
      minimal_response: !withAttributes,
      no_attributes: !withAttributes,
    })
    return response[entityId] ?? []
  }
}

export default new HistoryService()
