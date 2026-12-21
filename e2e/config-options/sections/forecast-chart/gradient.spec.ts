import { expect, test } from '../../../utils/fixtures'

const futureBar = 'clock-weather-card-forecast-chart .column:not(.column--current) .bar >> nth=4'

test.describe('sections.forecast_chart.gradient', () => {
  test('colors the columns along the configured gradient (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, gradient: { 0: \'#ff0000\' } } }' })
    await expect(clockWeatherCard.locator(futureBar))
      .toHaveCSS('background-color', 'rgb(255, 0, 0)')

    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, gradient: { 0: \'#0000ff\' } } }' })
    await expect(clockWeatherCard.locator(futureBar))
      .toHaveCSS('background-color', 'rgb(0, 0, 255)')
  })

  test('rejects an unsupported color', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { gradient: { 0: blue } } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_chart.gradient" has invalid value "value at 0", expected hex (#rgb, #rrggbb) or rgb() colors')
  })
})
