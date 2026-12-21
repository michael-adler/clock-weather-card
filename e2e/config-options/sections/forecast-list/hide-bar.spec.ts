import type { DailyWeatherForecast } from '../../../../src/types'
import { expect, test } from '../../../utils/fixtures'

const DAILY: DailyWeatherForecast[] = [
  { datetime: '2025-09-14T00:00:00+00:00', condition: 'sunny',  templow: 5, temperature: 14, precipitation_probability: 0 },
  { datetime: '2025-09-15T00:00:00+00:00', condition: 'cloudy', templow: 4, temperature: 12, precipitation_probability: 0 },
]

test.describe('sections.forecast_list.hide_bar', () => {
  test('shows "low / high" instead of the bars', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({
      cardConfig: 'sections: { forecast_list: { hide_bar: true } }',
      // Beyond today's range: without a bar there is no dot to keep inside it.
      weather: { temperature: 20, forecast_daily: DAILY },
    })

    const items = clockWeatherCard.locator('clock-weather-card-forecast-list-item')
    await expect(items.locator('.temperatures'))
      .toHaveText(['5°C / 14°C', '4°C / 12°C'])
    await expect(items.locator('.bar-track'))
      .toHaveCount(0)
  })

  test('toggles the bars at runtime (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_list: { hide_bar: true } }', weather: { temperature: 8, forecast_daily: DAILY } })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-list-item .temperatures'))
      .toHaveCount(DAILY.length)

    await setupCard({ weather: { temperature: 8, forecast_daily: DAILY } })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-list-item .bar-track'))
      .toHaveCount(DAILY.length)
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-list-item .temperatures'))
      .toHaveCount(0)
  })

  test('rejects a non-boolean value', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_list: { hide_bar: nope } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_list.hide_bar" has invalid value "nope", expected true or false')
  })
})
