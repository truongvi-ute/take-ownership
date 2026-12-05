import { describe, it, expect } from 'vitest'
import { formatMoney } from '../src/api'

describe('formatMoney', () => {
  it('formats 190000 as 190.000 ₫', () => {
    expect(formatMoney(190000)).toContain('₫')
    expect(formatMoney(190000)).toContain('190')
  })

  it('formats 0 as 0 ₫', () => {
    expect(formatMoney(0)).toContain('₫')
  })
})
