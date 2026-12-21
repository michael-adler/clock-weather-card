import { expect, test } from '../../../../utils/fixtures'

const ROWS = (column: number): string => `
sections:
  header:
    rows:
      - segments: [{ type: weather, attribute: temperature }]
      - column: ${column}
        alignment: right
        segments: [{ type: weather }]
      - column: ${column}
        alignment: right
        segments: [{ type: time }]
`

test.describe('sections.header.rows[].column', () => {
  test('places rows of a higher column to the right', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: ROWS(2) })

    const columns = clockWeatherCard.locator('clock-weather-card-header-details > .column')
    await expect(columns)
      .toHaveCount(2)
    await expect(columns.nth(1)
      .locator('clock-weather-card-header-details-row'))
      .toHaveCount(2)
    const left = (await columns.nth(0)
      .boundingBox())!
    const right = (await columns.nth(1)
      .boundingBox())!
    expect(right.x)
      .toBeGreaterThan(left.x + left.width - 1)
  })

  test('stacks all rows again in one column at runtime (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({ cardConfig: ROWS(2) })
    await expect(clockWeatherCard.locator('clock-weather-card-header-details > .column'))
      .toHaveCount(2)

    await setupCard({ cardConfig: ROWS(1) })
    await expect(clockWeatherCard.locator('clock-weather-card-header-details > .column'))
      .toHaveCount(0)
    await expect(clockWeatherCard.locator('clock-weather-card-header-details > clock-weather-card-header-details-row'))
      .toHaveCount(3)
  })

  test('rejects a column below 1', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { header: { rows: [{ column: 0, segments: [{ type: time }] }] } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.header.rows[0].column" has invalid value "0", expected a positive integer')
  })
})
