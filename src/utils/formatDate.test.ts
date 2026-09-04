import { formatDate } from './formatDate'

describe('formatDate', () => {
  it('converts an ISO date (YYYY-MM-DD) to DD-MM-YY', () => {
    expect(formatDate('2026-09-04')).toBe('04-09-26')
  })

  it('keeps leading zeros on day and month', () => {
    expect(formatDate('2026-01-05')).toBe('05-01-26')
  })

  it('handles years outside the 2000s correctly by keeping the last two digits', () => {
    expect(formatDate('1999-12-31')).toBe('31-12-99')
  })
})
