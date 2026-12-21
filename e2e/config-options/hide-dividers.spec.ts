import { expect, test } from '../utils/fixtures'

const visibleDividers = 'clock-weather-card-divider:visible'

test.describe('hide_dividers', () => {
  test('hides the lines between the sections, following changes (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({})
    await expect(clockWeatherCard.locator(visibleDividers))
      .not.toHaveCount(0)

    await setupCard({ cardConfig: 'hide_dividers: true\nsections: { forecast_chart: { hide: false, beside_list: true } }' })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column'))
      .toHaveCount(12)
    await expect(clockWeatherCard.locator(visibleDividers))
      .toHaveCount(0)
  })

  test('rejects a non-boolean value', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'hide_dividers: yes please' })

    await cardErrorMessage()
      .toContain('Config option "hide_dividers" has invalid value "yes please", expected true or false')
  })
})
