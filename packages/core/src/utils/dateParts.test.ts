import { isRealDate, parseDateParts } from './dateParts'

describe('parseDateParts', () => {
  it.each([
    ['2026-11-22', { day: 22, month: 11, year: 2026 }],
    ['22.11.2026', { day: 22, month: 11, year: 2026 }],
    ['22/11/26', { day: 22, month: 11, year: 2026 }],
    ['22-11-2026', { day: 22, month: 11, year: 2026 }],
    ['22.11', { day: 22, month: 11 }],
    ['5/9', { day: 5, month: 9 }],
  ])('parses the numeric date %j', (cell, expected) => {
    expect(parseDateParts(cell)).toEqual(expected)
  })

  it.each([
    ['18-Sep', { day: 18, month: 9 }],
    ['05-oct', { day: 5, month: 10 }],
    ['21-SEP', { day: 21, month: 9 }],
    ['18 Sep 2026', { day: 18, month: 9, year: 2026 }],
    ['18.Sep.2026', { day: 18, month: 9, year: 2026 }],
    ['5-oct-26', { day: 5, month: 10, year: 2026 }],
    ['18 septiembre', { day: 18, month: 9 }],
    ['3-Sept.', { day: 3, month: 9 }],
    ['12-ene', { day: 12, month: 1 }],
    ['12-abr', { day: 12, month: 4 }],
    ['1-ago', { day: 1, month: 8 }],
    ['25-dic', { day: 25, month: 12 }],
    ['25-Dec', { day: 25, month: 12 }],
    ['2-mär', { day: 2, month: 3 }],
    ['2-Mär', { day: 2, month: 3 }],
  ])('parses the month-name date %j', (cell, expected) => {
    expect(parseDateParts(cell)).toEqual(expected)
  })

  it.each([
    '',
    'Inicio',
    'Lunes',
    'yesterday',
    '18-Foo',
    '32-Sep',
    '0-Sep',
    '15.13',
    '32.01',
    '0.5',
    '18',
    '18-',
    'Sep-18',
  ])('returns null for %j', (cell) => {
    expect(parseDateParts(cell)).toBeNull()
  })

  it('does not check that the exact calendar date exists', () => {
    expect(parseDateParts('31-Feb')).toEqual({ day: 31, month: 2 })
  })
})

describe('isRealDate', () => {
  it('accepts real dates, including 29 Feb in a leap year', () => {
    expect(isRealDate(2026, 9, 18)).toBe(true)
    expect(isRealDate(2024, 2, 29)).toBe(true)
  })

  it('rejects dates that roll over', () => {
    expect(isRealDate(2026, 2, 29)).toBe(false)
    expect(isRealDate(2026, 4, 31)).toBe(false)
  })
})
