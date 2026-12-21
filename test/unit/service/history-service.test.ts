import type { HomeAssistant } from 'custom-card-helpers'
import { DateTime } from 'luxon'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import historyService from '@/service/history-service'

vi.mock('@/service/logger', () => ({ default: { debug: (): void => {}, warn: (): void => {}, error: (): void => {} } }))

// Each test uses its own range, as the service caches across tests.
let hour = 0
const range = (): [DateTime, DateTime] => {
  hour += 2
  const start = DateTime.fromISO('2025-09-14T00:00:00Z')
    .plus({ hours: hour })
  return [start, start.plus({ hours: 2 })]
}

const hassWith = (callWS: (msg: Record<string, unknown>) => Promise<unknown>): HomeAssistant => ({
  callWS: vi.fn(callWS),
  states: {
    'sensor.outside': { state: '50', attributes: { unit_of_measurement: '°F' } },
    'weather.home': { state: 'sunny', attributes: { temperature_unit: '°C' } },
  },
}) as unknown as HomeAssistant

describe('historyService.temperatures', () => {
  let calls: Record<string, unknown>[]

  beforeEach(() => {
    calls = []
  })

  it('reads the numeric states of a sensor without attributes, converting them', async () => {
    const hass = hassWith(async (msg) => {
      calls.push(msg)
      return { 'sensor.outside': [{ s: '50', lu: 1757808000 }, { s: 'unavailable', lu: 1757808100 }, { s: '59', lu: 1757808200.5 }] }
    })
    const [start, end] = range()

    expect(await historyService.temperatures(hass, 'sensor.outside', start, end, '°C'))
      .toEqual([{ at: 1757808000000, temperature: 10 }, { at: 1757808200500, temperature: 15 }])
    expect(calls)
      .toEqual([{
        type: 'history/history_during_period',
        start_time: start.toISO(),
        end_time: end.toISO(),
        entity_ids: ['sensor.outside'],
        significant_changes_only: false,
        minimal_response: true,
        no_attributes: true,
      }])
  })

  it('reads the temperature attribute of a weather entity', async () => {
    const hass = hassWith(async (msg) => {
      calls.push(msg)
      return { 'weather.home': [{ s: 'sunny', a: { temperature: 20 }, lu: 1757808000 }, { s: 'sunny', a: {}, lu: 1757808100 }] }
    })

    expect(await historyService.temperatures(hass, 'weather.home', ...range(), '°C'))
      .toEqual([{ at: 1757808000000, temperature: 20 }])
    expect(calls[0])
      .toMatchObject({ minimal_response: false, no_attributes: false })
  })

  it('asks Home Assistant once per range and unit', async () => {
    const hass = hassWith(async () => ({ 'sensor.outside': [{ s: '50', lu: 1757808000 }] }))
    const [start, end] = range()

    await historyService.temperatures(hass, 'sensor.outside', start, end, '°F')
    await historyService.temperatures(hass, 'sensor.outside', start, end, '°F')
    await historyService.temperatures(hass, 'sensor.outside', start, end, '°C')

    expect(hass.callWS)
      .toHaveBeenCalledTimes(2)
  })

  it('resolves empty without the entity in the response', async () => {
    const hass = hassWith(async () => ({}))

    expect(await historyService.temperatures(hass, 'sensor.outside', ...range(), '°F'))
      .toEqual([])
  })

  it('resolves empty when the call fails, and asks again next time', async () => {
    const hass = hassWith(async () => { throw new Error('Unknown command.') })
    const [start, end] = range()

    expect(await historyService.temperatures(hass, 'sensor.outside', start, end, '°F'))
      .toEqual([])
    await historyService.temperatures(hass, 'sensor.outside', start, end, '°F')
    expect(hass.callWS)
      .toHaveBeenCalledTimes(2)
  })
})
