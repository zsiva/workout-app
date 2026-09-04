import { generateScheduleDates } from './scheduleDates'

// September 4, 2026 is a Friday; September 7, 2026 is the following Monday.
const friday = new Date(2026, 8, 4)
const monday = new Date(2026, 8, 7)

describe('generateScheduleDates', () => {
  it('uses the start date as day one when it matches the pattern', () => {
    const dates = generateScheduleDates(friday, 3, 1)

    expect(dates).toEqual(['2026-09-04'])
  })

  it('schedules 3/week as Mon, Wed, Fri when starting on a Monday', () => {
    const dates = generateScheduleDates(monday, 3, 3)

    expect(dates).toEqual(['2026-09-07', '2026-09-09', '2026-09-11'])
  })

  it('schedules 4/week as Mon, Wed, Fri, Sun when starting on a Monday', () => {
    const dates = generateScheduleDates(monday, 4, 4)

    expect(dates).toEqual(['2026-09-07', '2026-09-09', '2026-09-11', '2026-09-13'])
  })

  it('anchors the first date to the given start date, even mid-pattern', () => {
    // Starting on Friday for a 3x/week (Mon/Wed/Fri) plan: today is the
    // first workout, then the pattern continues to the next Mon and Wed.
    const dates = generateScheduleDates(friday, 3, 3)

    expect(dates).toEqual(['2026-09-04', '2026-09-07', '2026-09-09'])
  })

  it('continues the weekly pattern across multiple weeks', () => {
    const dates = generateScheduleDates(monday, 3, 6)

    expect(dates).toEqual([
      '2026-09-07',
      '2026-09-09',
      '2026-09-11',
      '2026-09-14',
      '2026-09-16',
      '2026-09-18',
    ])
  })

  it('schedules every weekday for 5/week', () => {
    const dates = generateScheduleDates(monday, 5, 5)

    expect(dates).toEqual([
      '2026-09-07',
      '2026-09-08',
      '2026-09-09',
      '2026-09-10',
      '2026-09-11',
    ])
  })

  it('falls back to a repeating pattern for counts without a curated schedule', () => {
    const dates = generateScheduleDates(monday, 8, 8)

    expect(dates).toHaveLength(8)
    expect(new Set(dates).size).toBe(8)
  })

  it('does not mutate the given start date', () => {
    const original = new Date(2026, 8, 4)
    const copy = new Date(original)

    generateScheduleDates(original, 3, 3)

    expect(original).toEqual(copy)
  })
})
