import { expect, test } from '../../../../../utils/fixtures'
import { DEFAULT_DATE, hourlyForecast } from '../../../../../utils/test-utils'

const TREND = 'sections: { header: { rows: [{ segments: [{ type: weather, attribute: temperature }, { type: temperature_trend }] }] } }'
// The current temperature and the next two forecasted hours; there is no recorder for the past ones.
const forecast = (next: number[]): ReturnType<typeof hourlyForecast> =>
  hourlyForecast(DEFAULT_DATE, ['sunny', 'sunny', 'sunny'], i => ({ temperature: [10, ...next][i] }))

test.describe('sections.header.rows[].segments[] of type temperature_trend', () => {
  test('shows a rising, falling or stable thermometer and follows changes', async ({ setupCard, clockWeatherCard }) => {
    const icon = clockWeatherCard.locator('clock-weather-card-temperature-trend-segment img')

    await setupCard({ cardConfig: TREND, weather: { temperature: 10, forecast_hourly: forecast([12, 14]) } })
    await expect(icon)
      .toHaveAttribute('data-trend', 'rising')
    await expect(icon)
      .toHaveAttribute('src', /thermometer-warmer/)

    await setupCard({ cardConfig: TREND, weather: { temperature: 10, forecast_hourly: forecast([8, 6]) } })
    await expect(icon)
      .toHaveAttribute('data-trend', 'falling')
    await expect(icon)
      .toHaveAttribute('src', /thermometer-colder/)

    await setupCard({ cardConfig: TREND, weather: { temperature: 10, forecast_hourly: forecast([10.2, 10.3]) } })
    await expect(icon)
      .toHaveAttribute('data-trend', 'stable')
  })

  test('is as tall as the text of its row', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: 'sections: { header: { rows: [{ font_size: 5rem, segments: [{ type: temperature_trend }] }] } }' })

    const box = (await clockWeatherCard.locator('clock-weather-card-temperature-trend-segment img')
      .boundingBox())!
    expect(box.height)
      .toBeCloseTo(5 * 14, 0)
  })
})
