import { expect, test } from '../../../utils/fixtures'

const currentTemperature = '.column--current .temperature'

test.describe('sections.forecast_chart.round_temperatures', () => {
  test('shows decimals when false', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, round_temperatures: false } }', weather: { temperature: 21.4 } })

    await expect(clockWeatherCard.locator(`clock-weather-card-forecast-chart ${currentTemperature}`))
      .toHaveText('21.4°')
  })

  test('overrides the card-wide option and follows changes (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'round_temperatures: false\nsections: { forecast_chart: { hide: false } }', weather: { temperature: 21.4 } })
    await expect(clockWeatherCard.locator(`clock-weather-card-forecast-chart ${currentTemperature}`))
      .toHaveText('21.4°')

    await setupCard({ cardConfig: 'round_temperatures: false\nsections: { forecast_chart: { hide: false, round_temperatures: true } }', weather: { temperature: 21.4 } })
    await expect(clockWeatherCard.locator(`clock-weather-card-forecast-chart ${currentTemperature}`))
      .toHaveText('21°')
  })

  test('rejects a non-boolean value', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { round_temperatures: 1 } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_chart.round_temperatures" has invalid value "1", expected true or false')
  })
})
