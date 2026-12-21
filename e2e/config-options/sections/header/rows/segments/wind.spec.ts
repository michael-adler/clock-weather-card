import { expect, test } from '../../../../../utils/fixtures'

const WIND = 'sections: { header: { rows: [{ segments: [{ type: wind }] }] } }'

test.describe('sections.header.rows[].segments[] of type wind', () => {
  test('shows speed, gusts and direction', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({
      cardConfig: WIND,
      weather: { extra_attributes: { wind_speed: 12.4, wind_gust_speed: 20.6, wind_speed_unit: 'km/h', wind_bearing: 315 } },
    })

    await expect(clockWeatherCard.locator('clock-weather-card-wind-segment'))
      .toHaveText('12 / 21 km/h NW')
  })

  test('leaves out what the entity does not report and follows changes', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: WIND, weather: { extra_attributes: { wind_speed: 5, wind_speed_unit: 'mph' } } })
    await expect(clockWeatherCard.locator('clock-weather-card-wind-segment'))
      .toHaveText('5 mph')

    await setupCard({ cardConfig: WIND, weather: { extra_attributes: { wind_speed: 7, wind_speed_unit: 'mph', wind_bearing: 'SSE' } } })
    await expect(clockWeatherCard.locator('clock-weather-card-wind-segment'))
      .toHaveText('7 mph SSE')
  })
})
