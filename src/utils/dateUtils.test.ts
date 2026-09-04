import { parseLocalIsoDate, toLocalIsoDate, toMondayIndexedWeekday } from './dateUtils'

describe('toMondayIndexedWeekday', () => {
  it('maps Monday to 0', () => {
    expect(toMondayIndexedWeekday(new Date(2026, 8, 7))).toBe(0)
  })

  it('maps Friday to 4', () => {
    expect(toMondayIndexedWeekday(new Date(2026, 8, 4))).toBe(4)
  })

  it('maps Sunday to 6', () => {
    expect(toMondayIndexedWeekday(new Date(2026, 8, 6))).toBe(6)
  })
})

describe('toLocalIsoDate', () => {
  it('formats a date as YYYY-MM-DD using local components', () => {
    expect(toLocalIsoDate(new Date(2026, 8, 4))).toBe('2026-09-04')
  })

  it('pads single-digit months and days', () => {
    expect(toLocalIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('parseLocalIsoDate', () => {
  it('parses a YYYY-MM-DD string into a Date at local midnight', () => {
    const date = parseLocalIsoDate('2026-09-04')

    expect(date.getFullYear()).toBe(2026)
    expect(date.getMonth()).toBe(8)
    expect(date.getDate()).toBe(4)
  })

  it('round-trips with toLocalIsoDate', () => {
    expect(toLocalIsoDate(parseLocalIsoDate('2026-01-05'))).toBe('2026-01-05')
  })
})
