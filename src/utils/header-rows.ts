import type { RowConfig } from '@/types'

/** The rows of each header column, ordered by column number. */
export const rowsByColumn = (rows: RowConfig[]): RowConfig[][] => {
  const columns = new Map<number, RowConfig[]>()
  for (const row of rows) columns.set(row.column ?? 1, [...columns.get(row.column ?? 1) ?? [], row])
  return [...columns].sort(([a], [b]) => a - b)
    .map(([, rows]) => rows)
}
