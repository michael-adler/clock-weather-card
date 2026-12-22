import { expect, test } from '../../../utils/fixtures'

const TEMPERATURE = 'clock-weather-card-forecast-chart .temperature'
const TIME = 'clock-weather-card-forecast-chart .time'

test.describe('sections.forecast_chart.font_size', () => {
  test('scales the temperatures and hours at runtime when the config changes (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, count: 4, font_size: 20px } }' })
    for (const selector of [TEMPERATURE, TIME]) {
      await expect(clockWeatherCard.locator(selector)
        .first())
        .toHaveCSS('font-size', '16px')
    }

    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, count: 4, font_size: 40px } }' })
    for (const selector of [TEMPERATURE, TIME]) {
      await expect(clockWeatherCard.locator(selector)
        .first())
        .toHaveCSS('font-size', '32px')
    }
    await expect(clockWeatherCard.locator(TIME)
      .first())
      .toHaveCSS('height', '36px')
  })

  test('rejects values that are not a valid CSS length', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { font_size: big } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_chart.font_size" has invalid value "big", expected a CSS length in px, rem, em, vh, vw or %')
  })
})
