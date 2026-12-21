const COMPASS_POINTS = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW']

/** Maps a bearing in degrees to one of 16 compass points. Some integrations report the point itself, which is kept. */
export function windDirection(bearing: unknown): string | null {
  if (typeof bearing === 'string') {
    const trimmed = bearing.trim()
    if (trimmed === '') return null
    const numeric = Number(trimmed)
    return Number.isFinite(numeric) ? windDirection(numeric) : trimmed
  }
  if (typeof bearing !== 'number' || !Number.isFinite(bearing)) return null
  const normalized = ((bearing % 360) + 360) % 360
  return COMPASS_POINTS[Math.round(normalized / 22.5) % 16]
}
