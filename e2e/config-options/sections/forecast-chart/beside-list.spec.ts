import { expect, test } from '../../../utils/fixtures'

test.describe('sections.forecast_chart.beside_list', () => {
  test('places the chart right of the list, as tall as the list', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, beside_list: true } }' })

    const list = clockWeatherCard.locator('.forecast-beside > clock-weather-card-forecast-list')
    const chart = clockWeatherCard.locator('.forecast-beside > clock-weather-card-forecast-chart')
    await expect(chart.locator('.column'))
      .toHaveCount(12)
    const listBox = (await list.boundingBox())!
    const chartBox = (await chart.boundingBox())!
    expect(chartBox.x)
      .toBeGreaterThan(listBox.x + listBox.width - 1)
    expect(Math.abs(chartBox.height - listBox.height))
      .toBeLessThan(2)
  })

  test('moves the chart beside the list and back at runtime (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false } }' })
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column'))
      .toHaveCount(12)
    await expect(clockWeatherCard.locator('.forecast-beside'))
      .toHaveCount(0)

    await setupCard({ cardConfig: 'sections: { forecast_chart: { hide: false, beside_list: true } }' })
    await expect(clockWeatherCard.locator('.forecast-beside > clock-weather-card-forecast-chart'))
      .toHaveCount(1)
  })

  test('stands alone when the list is hidden', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { forecast_list: { hide: true }, forecast_chart: { hide: false, beside_list: true } }' })

    await expect(clockWeatherCard.locator('.forecast-beside'))
      .toHaveCount(0)
    await expect(clockWeatherCard.locator('clock-weather-card-forecast-chart .column'))
      .toHaveCount(12)
  })

  test('rejects a non-boolean value', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { forecast_chart: { beside_list: left } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.forecast_chart.beside_list" has invalid value "left", expected true or false')
  })
})
