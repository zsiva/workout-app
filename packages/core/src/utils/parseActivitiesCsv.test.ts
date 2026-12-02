import { parseActivitiesCsv } from './parseActivitiesCsv'

// Mon 30 Nov 2026 — dates without a year resolve relative to this.
const referenceDate = new Date(2026, 10, 30)

describe('parseActivitiesCsv', () => {
  describe('the sample layout (tab-separated, decimal comma, blank type column)', () => {
    const text = '22.11\t6,05\t\t0:42:12\n27.11\t5,5\t\t0:36:35\n'

    it('parses date, distance and total time, defaulting the type', () => {
      const { activities, errors } = parseActivitiesCsv(text, { referenceDate })

      expect(errors).toEqual([])
      expect(activities).toEqual([
        { date: '2026-11-22', distanceKm: 6.05, durationSeconds: 2532, type: 'other' },
        { date: '2026-11-27', distanceKm: 5.5, durationSeconds: 2195, type: 'other' },
      ])
    })

    it('uses the defaultType option when the type cell is blank', () => {
      const { activities } = parseActivitiesCsv(text, { referenceDate, defaultType: 'run' })

      expect(activities.map((a) => a.type)).toEqual(['run', 'run'])
    })
  })

  describe('delimiters and file quirks', () => {
    it('parses a comma-delimited file when decimal commas are quoted', () => {
      const text = 'Date,Distance,Total time,Type\n22.11,"6,05",0:42:12,Running\n'

      const { activities, errors } = parseActivitiesCsv(text, { referenceDate })

      expect(errors).toEqual([])
      expect(activities).toEqual([
        { date: '2026-11-22', distanceKm: 6.05, durationSeconds: 2532, type: 'run' },
      ])
    })

    it('parses a semicolon-delimited file with decimal commas', () => {
      const { activities } = parseActivitiesCsv('22.11;6,05;0:42:12;cycling', { referenceDate })

      expect(activities).toEqual([
        { date: '2026-11-22', distanceKm: 6.05, durationSeconds: 2532, type: 'bike' },
      ])
    })

    it('skips a header row even when its columns are not delimited the same way as the data', () => {
      const text = 'Date Distance Total time type\n22.11\t6,05\t\t0:42:12'

      const { activities, errors } = parseActivitiesCsv(text, { referenceDate })

      expect(errors).toEqual([])
      expect(activities).toHaveLength(1)
    })

    it('skips a header row case-insensitively', () => {
      const { activities, errors } = parseActivitiesCsv(
        'DATE,Distance,Time,Type\n22.11,6.05,0:42:12,run',
        {
          referenceDate,
        },
      )

      expect(errors).toEqual([])
      expect(activities).toHaveLength(1)
    })

    it('ignores a leading byte-order mark', () => {
      const { activities, errors } = parseActivitiesCsv('﻿Date,Distance,Time\n22.11,6.05,0:42:12', {
        referenceDate,
      })

      expect(errors).toEqual([])
      expect(activities).toHaveLength(1)
    })

    it('handles Windows and old-Mac line endings', () => {
      const { activities } = parseActivitiesCsv(
        '22.11,6.05,0:42:12\r\n23.11,5,0:30:00\r24.11,4,0:20:00',
        {
          referenceDate,
        },
      )

      expect(activities).toHaveLength(3)
    })

    it('accepts the time before the type, or the type before the time', () => {
      const { activities } = parseActivitiesCsv('22.11,6.05,0:42:12,run\n23.11,5,swim,0:30:00', {
        referenceDate,
      })

      expect(activities.map((a) => a.type)).toEqual(['run', 'swim'])
    })

    it('returns nothing for empty or whitespace-only input', () => {
      expect(parseActivitiesCsv('', { referenceDate })).toEqual({ activities: [], errors: [] })
      expect(parseActivitiesCsv('  \n\n  ', { referenceDate })).toEqual({
        activities: [],
        errors: [],
      })
    })

    it('ignores blank lines and delimiter-only rows', () => {
      const { activities, errors } = parseActivitiesCsv(
        '22.11,6.05,0:42:12\n\n,,,\n23.11,5,0:30:00',
        {
          referenceDate,
        },
      )

      expect(errors).toEqual([])
      expect(activities).toHaveLength(2)
    })
  })

  describe('dates', () => {
    const parseDate = (cell: string) =>
      parseActivitiesCsv(`${cell},5,0:30:00`, { referenceDate }).activities[0]?.date

    it('resolves a year-less date to the current year when it is not in the future', () => {
      expect(parseDate('22.11')).toBe('2026-11-22')
    })

    it('treats today as valid', () => {
      expect(parseDate('30.11')).toBe('2026-11-30')
    })

    it('rolls a year-less date that would be in the future back to last year', () => {
      expect(parseDate('01.12')).toBe('2025-12-01')
    })

    it('finds the most recent leap year for a year-less 29 Feb', () => {
      expect(parseDate('29.02')).toBe('2024-02-29')
    })

    it('parses four-digit and two-digit years, day first', () => {
      expect(parseDate('22.11.2025')).toBe('2025-11-22')
      expect(parseDate('22/11/25')).toBe('2025-11-22')
      expect(parseDate('04-09-26')).toBe('2026-09-04')
    })

    it('parses ISO dates', () => {
      expect(parseDate('2026-09-04')).toBe('2026-09-04')
    })

    it.each(['31.02.2026', '32.01.2026', '15.13.2026', '2026-02-30', 'yesterday', ''])(
      'rejects the invalid date %j',
      (cell) => {
        const { activities, errors } = parseActivitiesCsv(`${cell},5,0:30:00`, { referenceDate })

        expect(activities).toEqual([])
        expect(errors).toHaveLength(1)
        expect(errors[0].message).toContain('Unrecognised date')
      },
    )
  })

  describe('distance', () => {
    const parseDistance = (cell: string) =>
      parseActivitiesCsv(`22.11\t${cell}\t0:30:00`, { referenceDate }).activities[0]?.distanceKm

    it('accepts a decimal comma or a decimal point', () => {
      expect(parseDistance('6,05')).toBe(6.05)
      expect(parseDistance('6.05')).toBe(6.05)
      expect(parseDistance('10')).toBe(10)
    })

    it.each(['0', '0,0', '-5', 'abc', '', '5km', '1,2,3'])(
      'rejects the invalid distance %j',
      (cell) => {
        const { activities, errors } = parseActivitiesCsv(`22.11\t${cell}\t0:30:00`, {
          referenceDate,
        })

        expect(activities).toEqual([])
        expect(errors[0].message).toContain('Invalid distance')
      },
    )
  })

  describe('total time', () => {
    const parseSeconds = (cell: string) =>
      parseActivitiesCsv(`22.11,5,${cell}`, { referenceDate }).activities[0]?.durationSeconds

    it('converts H:MM:SS to total seconds', () => {
      expect(parseSeconds('1:15:00')).toBe(4500)
      expect(parseSeconds('12:00:00')).toBe(43200)
      expect(parseSeconds('0:00:45')).toBe(45)
    })

    it('keeps the seconds exactly, without rounding', () => {
      expect(parseSeconds('0:42:12')).toBe(2532)
      expect(parseSeconds('0:36:35')).toBe(2195)
      expect(parseSeconds('0:36:29')).toBe(2189)
    })

    it('reports a missing time', () => {
      const { activities, errors } = parseActivitiesCsv('22.11,5', { referenceDate })

      expect(activities).toEqual([])
      expect(errors[0].message).toContain('Missing total time')
    })

    it.each(['42:12', '0:60:00', '0:00:61', '0:00:00', '1:2:3'])(
      'rejects the unsupported or zero time %j',
      (cell) => {
        const { activities, errors } = parseActivitiesCsv(`22.11,5,${cell}`, { referenceDate })

        expect(activities).toEqual([])
        expect(errors[0].message).toContain('Invalid total time')
      },
    )
  })

  describe('type', () => {
    const parseType = (cell: string) =>
      parseActivitiesCsv(`22.11,5,0:30:00,${cell}`, { referenceDate }).activities[0]?.type

    it('matches the stored value or the label, case-insensitively', () => {
      expect(parseType('run')).toBe('run')
      expect(parseType('Running')).toBe('run')
      expect(parseType('CYCLING')).toBe('bike')
      expect(parseType('bike')).toBe('bike')
      expect(parseType('Strength')).toBe('strength')
    })

    it('reports an unknown type instead of silently falling back', () => {
      const { activities, errors } = parseActivitiesCsv('22.11,5,0:30:00,yoga', { referenceDate })

      expect(activities).toEqual([])
      expect(errors[0].message).toBe('Unknown type "yoga"')
    })
  })

  describe('error reporting', () => {
    it('keeps valid rows and reports bad ones with their 1-based line numbers', () => {
      const text = [
        'Date,Distance,Time',
        '22.11,6.05,0:42:12',
        '',
        'oops,5,0:30:00',
        '27.11,5.5,0:36:35',
      ].join('\n')

      const { activities, errors } = parseActivitiesCsv(text, { referenceDate })

      expect(activities.map((a) => a.date)).toEqual(['2026-11-22', '2026-11-27'])
      expect(errors).toEqual([{ line: 4, message: 'Unrecognised date "oops"' }])
    })

    it('reports only the first problem for a row', () => {
      const { errors } = parseActivitiesCsv('oops,abc,nope', { referenceDate })

      expect(errors).toHaveLength(1)
      expect(errors[0].message).toContain('Unrecognised date')
    })

    it('does not assign ids (callers do that when saving)', () => {
      const { activities } = parseActivitiesCsv('22.11,5,0:30:00', { referenceDate })

      expect(activities[0]).not.toHaveProperty('id')
    })
  })

  it('defaults the reference date to now', () => {
    const today = new Date()
    const cell = `${String(today.getDate()).padStart(2, '0')}.${String(today.getMonth() + 1).padStart(2, '0')}`

    const { activities } = parseActivitiesCsv(`${cell},5,0:30:00`)

    expect(activities[0].date).toBe(
      `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
    )
  })
})
