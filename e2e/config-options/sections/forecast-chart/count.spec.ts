import { expect, test } from '../../../utils/fixtures'

test.describe('sections.forecast_chart.count', () => {
  test('shows the configured number of hours, a quarter of them past', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, count: 8 } }' })

    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .time'))
      .toHaveText(['8', '9', '10', '11', '12', '13', '14', '15'])
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column')
      .nth(2))
      .toHaveClass(/column--current/)
  })

  test('changes the number of hours at runtime (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, count: 4 } }' })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column'))
      .toHaveCount(4)

    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, count: 16 } }' })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column'))
      .toHaveCount(16)
  })

  test('rejects a count below 1', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { count: 0 } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_chart.count" has invalid value "0", expected a positive integer')
  })
})
