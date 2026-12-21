import { describe, expect, it } from 'vitest'

import { rowsByColumn } from '@/utils/header-rows'

describe('rowsByColumn', () => {
  it('groups rows by column number in ascending order, rows without one in the first', () => {
    const a = { segments: [] }
    const b = { column: 3, segments: [] }
    const c = { column: 1, segments: [] }
    const d = { column: 3, segments: [] }
    expect(rowsByColumn([b, a, d, c]))
      .toEqual([[a, c], [b, d]])
  })

  it('keeps a single column of rows', () => {
    const rows = [{ segments: [] }, { segments: [] }]
    expect(rowsByColumn(rows))
      .toEqual([rows])
  })
})
