import type { TemperatureTrend } from '@/types'

/** Compares the first and last of the known temperatures around now; changes within the threshold count as stable. */
export function temperatureTrend(temperatures: (number | null)[], threshold: number): TemperatureTrend {
  const known = temperatures.filter((t): t is number => t !== null)
  if (known.length < 2) return 'stable'
  const change = known[known.length - 1] - known[0]
  if (change > threshold) return 'rising'
  if (change < -threshold) return 'falling'
  return 'stable'
}
