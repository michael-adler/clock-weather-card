import type { Locator } from '@playwright/test'

import { expect, test } from '../../../utils/fixtures'

const gapBelowHeader = async (card: Locator): Promise<number> => {
  const header = (await card.locator('clock-weather-card-header')
    .boundingBox())!
  const strip = (await card.locator('clock-weather-card-forecast-strip')
    .boundingBox())!
  return strip.y - (header.y + header.height)
}

test.describe('sections.header.bottom_spacing', () => {
  test('adds space between the header and the forecast, following changes (no reload)', async ({ setupCard, clockWeatherCard }) => {
    await setupCard({})
    const before = await gapBelowHeader(clockWeatherCard)

    await setupCard({ cardConfig: 'sections: { header: { bottom_spacing: 50px } }' })
    await expect.poll(() => gapBelowHeader(clockWeatherCard))
      .toBeCloseTo(before + 50, 0)

    await setupCard({})
    await expect.poll(() => gapBelowHeader(clockWeatherCard))
      .toBeCloseTo(before, 0)
  })

  test('rejects a value that is no CSS length', async ({ setupCard, cardErrorMessage }) => {
    await setupCard({ cardConfig: 'sections: { header: { bottom_spacing: lots } }' })

    await cardErrorMessage()
      .toContain('Config option "sections.header.bottom_spacing" has invalid value "lots", expected a CSS length in px, rem, em, vh, vw or %')
  })
})
