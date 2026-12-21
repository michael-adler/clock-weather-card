import { WeatherEntityFeature } from '../../src/types'
import { expect, test } from '../utils/fixtures'
import { DEFAULT_DATE, hourlyForecast } from '../utils/test-utils'

// The default date is 10:20 in Berlin; 12 columns lead with 3 past hours.
const SHOWN = 'sections: { forecast_chart: { hide: false } }'

test.describe('forecast_chart section', () => {
  test('is hidden by default', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({})

    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart'))
      .toHaveCount(0)
  })

  test('shows past, current and upcoming hours, the current one with the live temperature', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({
      cardConfig: SHOWN,
      weather: { temperature: 15, forecast_hourly: hourlyForecast(DEFAULT_DATE, Array(12)
        .fill('sunny'), i => ({ temperature: 10 + i })) },
    })

    const columns = clockWeatherCard.locator('clock-weather-card-forecast-chart .column')
    await expect(columns)
      .toHaveCount(12)
    await expect(columns.locator('.time'))
      .toHaveText(['7', '8', '9', '10', '11', '12', '13', '14', '15', '16', '17', '18'])
    // Without a recorder, past hours have no temperature.
    await expect(columns.locator('.temperature'))
      .toHaveText(['--', '--', '--', '15°', '11°', '12°', '13°', '14°', '15°', '16°', '17°', '18°'])
    await expect(columns.nth(3))
      .toHaveClass(/column--current/)
  })

  test('scales the columns with the temperature', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({
      cardConfig: SHOWN,
      weather: { temperature: 0, forecast_hourly: hourlyForecast(DEFAULT_DATE, Array(3)
        .fill('sunny'), i => ({ temperature: [0, 10, 30][i] })) },
    })

    const bars = clockWeatherCard.locator('clock-weather-card-forecast-chart .bar')
    await expect(bars.nth(3))
      .toHaveAttribute('style', /height: 25%/)
    await expect(bars.nth(5))
      .toHaveAttribute('style', /height: 95%/)
  })

  test('labels hours on a 12-hour clock', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: SHOWN, timeFormat: '12' })

    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .time'))
      .toHaveText(['7', '8', '9', '10', '11', '12', '1', '2', '3', '4', '5', '6'])
  })

  test('draws black bars with monochrome icons', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: `weather_icon_type: monochrome\n${SHOWN}` })

    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .bar')
      .nth(4))
      .toHaveCSS('background-color', 'rgb(0, 0, 0)')
  })

  test('warns when the entity has no hourly forecast', async ({ setupCard, clockWeatherCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: SHOWN, weather: { supportedFeatures: [WeatherEntityFeature.FORECAST_DAILY] } })

    await cardErrorMessage(clockWeatherCard.locator('clock-weather-card-forecast-chart'))
      .toBe('Entity "weather.mock_weather" does not support hourly forecasts')
  })
})
