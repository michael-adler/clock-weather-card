import type { DailyWeatherForecast } from '../../../../src/types'
import { WeatherEntityFeature } from '../../../../src/types'
import { expect, test } from '../../../utils/fixtures'

const DAILY: DailyWeatherForecast[] = [
  { datetime: '2025-09-14T00:00:00+00:00', condition: 'sunny',  templow: 5, temperature: 14, precipitation_probability: 0 },
  { datetime: '2025-09-15T00:00:00+00:00', condition: 'cloudy', templow: 4, temperature: 12, precipitation_probability: 0 },
]
const TWICE_DAILY = [
  { datetime: '2025-09-14T16:00:00+00:00', is_daytime: false, condition: 'clear-night', temperature: 3 },
  { datetime: '2025-09-15T04:00:00+00:00', is_daytime: true, condition: 'rainy', temperature: 16 },
]
const weather = {
  temperature: 8,
  forecast_daily: DAILY,
  forecast_twice_daily: TWICE_DAILY,
  supportedFeatures: [WeatherEntityFeature.FORECAST_DAILY, WeatherEntityFeature.FORECAST_HOURLY, WeatherEntityFeature.FORECAST_TWICE_DAILY],
}
const lows = 'clock-weather-card-forecast-list-item .temperature-low'
const highs = 'clock-weather-card-forecast-list-item .temperature-high'

test.describe('sections.forecast_list.overnight_lows', () => {
  test('takes the high of the day and the low of the night before it, today\'s low as measured', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_list: { overnight_lows: true } }', weather })

    // Last night has left the forecast and there is no recorder, so today's low is the current temperature.
    await expect(clockWeatherCard.locator(lows))
      .toHaveText(['8°C', '3°C'])
    await expect(clockWeatherCard.locator(highs))
      .toHaveText(['14°C', '16°C'])
  })

  test('switches to the overnight lows at runtime (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ weather })
    await expect(clockWeatherCard.locator(lows))
      .toHaveText(['5°C', '4°C'])

    await setupCard({ cardConfig: 'sections: { forecast_list: { overnight_lows: true } }', weather })
    await expect(clockWeatherCard.locator(lows))
      .toHaveText(['8°C', '3°C'])
  })

  test('keeps the daily forecast without a twice-daily one', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_list: { overnight_lows: true } }', weather: { temperature: 8, forecast_daily: DAILY } })

    await expect(clockWeatherCard.locator(lows))
      .toHaveText(['5°C', '4°C'])
  })

  test('requires the daily forecast', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_list: { overnight_lows: true, forecast_type: hourly } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_list.overnight_lows" requires "sections.forecast_list.forecast_type" to be "daily"')
  })

  test('rejects a non-boolean value', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_list: { overnight_lows: 2 } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_list.overnight_lows" has invalid value "2", expected true or false')
  })
})
