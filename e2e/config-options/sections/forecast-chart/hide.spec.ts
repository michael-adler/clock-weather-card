import { expect, test } from '../../../utils/fixtures'

test.describe('sections.forecast_chart.hide', () => {
  test('shows the chart when hide: false', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false } }' })

    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column'))
      .toHaveCount(12)
  })

  test('shows and hides the chart at runtime (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({})
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart'))
      .toHaveCount(0)

    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false } }' })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column'))
      .toHaveCount(12)

    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: true } }' })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart'))
      .toHaveCount(0)
  })

  test('rejects a non-boolean value', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: nope } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_chart.hide" has invalid value "nope", expected true or false')
  })
})
