import { expect, test } from '../../../utils/fixtures'
import { DEFAULT_DATE, hourlyForecast } from '../../../utils/test-utils'

const SECONDARY = hourlyForecast(DEFAULT_DATE, Array(12)
  .fill('snowy'), () => ({ temperature: -7 }))

test.describe('sections.forecast_chart.weather_entity', () => {
  test('charts the forecast of the override entity', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({
      cardConfig: 'sections: { forecast_chart: { hide: false, weather_entity: weather.mock_weather_2 } }',
      secondaryWeather: { temperature: -5, forecast_hourly: SECONDARY },
    })

    const columns = clockWeatherCard.locator('clock-weather-card-forecast-chart .column')
    await expect(columns.nth(3)
      .locator('.temperature'))
      .toHaveText('-5°')
    await expect(columns.nth(4)
      .locator('.temperature'))
      .toHaveText('-7°')
  })

  test('swaps to the override entity at runtime (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false } }', secondaryWeather: { forecast_hourly: SECONDARY } })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column')
      .nth(4)
      .locator('.temperature'))
      .not.toHaveText('-7°')

    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, weather_entity: weather.mock_weather_2 } }', secondaryWeather: { forecast_hourly: SECONDARY } })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column')
      .nth(4)
      .locator('.temperature'))
      .toHaveText('-7°')
  })

  test('rejects an entity that does not exist', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { weather_entity: weather.does_not_exist } }' })

    await cardErrorMessage()
      .toContain('Referenced entity "weather.does_not_exist" does not exist')
  })
})
