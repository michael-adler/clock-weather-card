import { describe, expect, it } from 'vitest'

import { chartColumns, chartPastHours, type ChartStyle, MISSING_TEMPERATURE } from '@/utils/forecast-chart'
import { normalizeGradient } from '@/utils/gradient'

const style = (overrides: Partial<ChartStyle> = {}): ChartStyle => ({
  unit: '°F',
  monochrome: false,
  stops: normalizeGradient({ 0: '#000000', 10: '#ffffff' }),
  format: t => `${Math.round(t)}°`,
  ...overrides,
})

const hour = (temperature: number | null, isCurrent = false): { label: string, temperature: number | null, isCurrent: boolean } => ({ label: 'h', temperature, isCurrent })

describe('chartPastHours', () => {
  it.each([[1, 0], [4, 1], [11, 2], [12, 3], [16, 4], [48, 4]])('leads %i columns with %i past hours', (count, expected) => {
    expect(chartPastHours(count))
      .toBe(expected)
  })
})

describe('chartColumns', () => {
  it('scales heights between 25% and 95% across a wide range', () => {
    expect(chartColumns([hour(40), hour(60), hour(80)], style())
      .map(c => c.heightPercent))
      .toEqual([25, 60, 95])
  })

  it('centers a narrow range within 15°F, so small changes look small', () => {
    expect(chartColumns([hour(50), hour(56)], style())
      .map(c => c.heightPercent))
      .toEqual([46, 74])
  })

  it('takes the minimum range as 15°F expressed in °C', () => {
    expect(chartColumns([hour(10), hour(10 + 15 * 5 / 9)], style({ unit: '°C' }))
      .map(c => c.heightPercent))
      .toEqual([25, 95])
  })

  it('formats temperatures and colors bars along the gradient, with readable text', () => {
    const [cold, warm] = chartColumns([hour(32), hour(50)], style())
    expect(cold)
      .toEqual({ label: 'h', temperature: '32°', heightPercent: expect.any(Number), isCurrent: false, color: '#000000', textColor: '#FFFFFF' })
    expect(warm)
      .toMatchObject({ temperature: '50°', color: '#ffffff', textColor: '#0B1523' })
  })

  it('darkens the current hour', () => {
    expect(chartColumns([hour(50, true)], style())[0])
      .toMatchObject({ isCurrent: true, color: '#b8b8b8' })
  })

  it('draws black bars with white text in monochrome, the current hour half transparent', () => {
    expect(chartColumns([hour(50), hour(60, true)], style({ monochrome: true }))
      .map(({ color, textColor }) => [color, textColor]))
      .toEqual([['#000000', '#FFFFFF'], ['rgba(0, 0, 0, 0.5)', '#FFFFFF']])
  })

  it('shows a short placeholder bar for unknown hours', () => {
    expect(chartColumns([hour(null), hour(50)], style())[0])
      .toEqual({ label: 'h', temperature: MISSING_TEMPERATURE, heightPercent: 16, isCurrent: false, color: 'rgba(140, 140, 140, 0.4)', textColor: '#FFFFFF' })
    expect(chartColumns([hour(null)], style({ monochrome: true }))[0].color)
      .toBe('#000000')
  })
})
