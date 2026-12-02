import { parsePlanCsv } from './parsePlanCsv'

// 1 Dec 2026 — week starts written without a year resolve relative to this.
const referenceDate = new Date(2026, 11, 1)

// The real-world sample: Spanish, tab-separated, emoji, "—" blanks, a first
// week that starts on a Friday, mixed-case month abbreviations.
const SAMPLE = [
  'Inicio\tLunes\tMartes\tMiércoles\tJueves\tViernes\tSábado\tDomingo',
  '18-Sep\t—\t—\t—\t—\t4 km \tDescanso\t6 km Z2',
  '21-Sep\t💪 Fuerza\t5 km Z2\t🧗 Escalada \t6 km Z2\t🧗 Escalada \t4 km Z2\t10 km Z2',
  "28-Sep\t💪 Fuerza\t4.5km \t🏊 Natación 30–40'\t5.5 km Z2\t5 km\tDescanso\t7.5 km ",
  "05-oct\t🏊 Natación 30–45'\t7 km — 3×1 km @ 6:15–6:25\t🧗 Escalada \t6 km Z2\t🧗 Escalada \t5 km Z2\t⭐ 17–18 km Z2",
  "12-oct\t💪 Fuerza ligera\t6 km — 3×1 km @ 6:10–6:20\t🏊 Natación 25–35' suave\t5 km Z2\t🧗 Escalada \t4 km muy suave\t🏁 Carrera 6 km",
  "19-oct\tDescanso\t9km\t🏊 Natación 20–30' suave\t5km\tDescanso\t20–25' trote opcional\t🏁 21,1 km",
].join('\n')

const parse = (text: string, options = {}) => parsePlanCsv(text, { referenceDate, ...options })

const summary = (text: string) =>
  (parse(text).plan?.workouts ?? []).map((w) => `${w.date} ${w.name}`)

describe('parsePlanCsv — the sample plan', () => {
  const { plan, restDayCount, errors } = parse(SAMPLE)

  it('parses without errors into a plan of six weeks', () => {
    expect(errors).toEqual([])
    expect(plan?.duration).toBe(6)
  })

  it('creates one workout per non-rest, non-blank day', () => {
    // 2 + 7 + 6 + 7 + 7 + 5
    expect(plan?.workouts).toHaveLength(34)
  })

  it('counts the rest days it skipped, but not the "—" blanks', () => {
    expect(restDayCount).toBe(4)
  })

  it('puts a first week that starts on a Friday on the right dates', () => {
    expect(summary(SAMPLE).slice(0, 2)).toEqual(['2026-09-18 4 km', '2026-09-20 6 km Z2'])
  })

  it('maps each weekday column to its date', () => {
    const week2 = summary(SAMPLE).slice(2, 9)

    expect(week2).toEqual([
      '2026-09-21 Fuerza',
      '2026-09-22 5 km Z2',
      '2026-09-23 Escalada',
      '2026-09-24 6 km Z2',
      '2026-09-25 Escalada',
      '2026-09-26 4 km Z2',
      '2026-09-27 10 km Z2',
    ])
  })

  it('crosses a month boundary', () => {
    const names = summary(SAMPLE)

    expect(names).toContain("2026-09-30 Natación 30–40'")
    expect(names).toContain('2026-10-01 5.5 km Z2')
    expect(names).toContain('2026-10-04 7.5 km')
  })

  it('removes icons but keeps the rest of the text exactly as written', () => {
    const names = (plan?.workouts ?? []).map((w) => w.name)

    expect(names).toContain('Fuerza ligera')
    expect(names).toContain('7 km — 3×1 km @ 6:15–6:25')
    expect(names).toContain('17–18 km Z2')
    expect(names).toContain('Carrera 6 km')
    expect(names).toContain('21,1 km')
    expect(names).toContain("20–25' trote opcional")
    expect(names.some((name) => /[💪🧗🏊⭐🏁]/u.test(name))).toBe(false)
  })

  it('adds no workout for Descanso days', () => {
    const dates = (plan?.workouts ?? []).map((w) => w.date)

    expect(dates).not.toContain('2026-09-19') // Sat, week 1
    expect(dates).not.toContain('2026-10-03') // Sat, week 3
    expect(dates).not.toContain('2026-10-19') // Mon, week 6
    expect(dates).not.toContain('2026-10-23') // Fri, week 6
  })

  it('numbers weeks 1-6 and days by weekday (Mon=1 … Sun=7)', () => {
    const workouts = plan?.workouts ?? []

    expect(workouts[0]).toMatchObject({ week: 1, day: 5 })
    expect(workouts[1]).toMatchObject({ week: 1, day: 7 })
    expect(workouts[workouts.length - 1]).toMatchObject({ week: 6, day: 7, date: '2026-10-25' })
    expect(new Set(workouts.map((w) => w.week))).toEqual(new Set([1, 2, 3, 4, 5, 6]))
  })

  it('returns workouts in chronological order', () => {
    const dates = (plan?.workouts ?? []).map((w) => w.date as string)

    expect(dates).toEqual([...dates].sort())
  })
})

describe('parsePlanCsv — the plan it builds', () => {
  const { plan } = parse(SAMPLE, { planName: 'Autumn block' })

  it('uses the given name, and a default otherwise', () => {
    expect(plan?.name).toBe('Autumn block')
    expect(parse(SAMPLE).plan?.name).toBe('Imported plan')
  })

  it('has no goal or intensity, since the file has neither', () => {
    expect(plan?.goal).toBe('')
    expect(plan?.intensity).toBeUndefined()
  })

  it('creates unchecked workouts with no duration or intensity, and unique ids', () => {
    const workouts = plan?.workouts ?? []

    expect(workouts.every((w) => w.completed === false)).toBe(true)
    expect(workouts.every((w) => !('duration' in w) && !('intensity' in w))).toBe(true)

    const ids = [plan?.id, ...workouts.map((w) => w.id)]
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('stamps a creation time', () => {
    expect(Number.isNaN(Date.parse(plan?.createdAt ?? ''))).toBe(false)
  })
})

describe('parsePlanCsv — language and text handling', () => {
  it('works with English headers, month names and rest words', () => {
    const text = [
      'Start\tMon\tTue\tWed\tThu\tFri\tSat\tSun',
      '21-Sep\tStrength\t5 km easy\tRest\t6 km\tRest day\t4 km\t10 km',
    ].join('\n')

    expect(summary(text)).toEqual([
      '2026-09-21 Strength',
      '2026-09-22 5 km easy',
      '2026-09-24 6 km',
      '2026-09-26 4 km',
      '2026-09-27 10 km',
    ])
    expect(parse(text).restDayCount).toBe(2)
  })

  it.each([
    'Descanso',
    'DESCANSO',
    'descanso activo',
    'Pausa',
    'Pause',
    'Rest',
    'Repos',
    'Ruhetag',
    'Riposo',
    '😴 Descanso',
  ])('treats %j as a rest day', (cell) => {
    const result = parse(`21-Sep\t${cell}\t5 km`)

    expect(result.plan?.workouts.map((w) => w.name)).toEqual(['5 km'])
    expect(result.restDayCount).toBe(1)
  })

  it('ignores accents when matching rest words', () => {
    expect(parse('21-Sep\tDéscanso\t5 km').restDayCount).toBe(1)
  })

  it('keeps a workout that only mentions rest after its first word', () => {
    const result = parse('21-Sep\t5×1 km, rest 2 min\tRestorative yoga\tPausa entre series')

    expect(result.plan?.workouts.map((w) => w.name)).toEqual([
      '5×1 km, rest 2 min',
      'Restorative yoga',
    ])
    expect(result.restDayCount).toBe(1)
  })

  it.each(['—', '–', '-', '', '   ', '🙂', '💪', '...'])(
    'adds nothing for the blank-looking cell %j',
    (cell) => {
      const result = parse(`21-Sep\t${cell}\t5 km`)

      expect(result.plan?.workouts.map((w) => w.name)).toEqual(['5 km'])
      expect(result.restDayCount).toBe(0)
    },
  )

  it('keeps non-Latin text', () => {
    expect(parse('21-Sep\t朝ラン 5 km\tПробежка 6 km').plan?.workouts.map((w) => w.name)).toEqual([
      '朝ラン 5 km',
      'Пробежка 6 km',
    ])
  })

  it('collapses extra whitespace', () => {
    expect(parse('21-Sep\t  5   km \t 6 km').plan?.workouts.map((w) => w.name)).toEqual([
      '5 km',
      '6 km',
    ])
  })

  it('strips skin-tone and joined emoji', () => {
    expect(parse('21-Sep\t🏃🏽‍♀️ Carrera\t🏋️ Pesas').plan?.workouts.map((w) => w.name)).toEqual([
      'Carrera',
      'Pesas',
    ])
  })
})

describe('parsePlanCsv — dates', () => {
  const firstDate = (cell: string, options = {}) =>
    parse(`${cell}\t5 km`, options).plan?.workouts[0].date

  it('picks the year that puts the first week closest to the reference date', () => {
    expect(firstDate('21-Sep')).toBe('2026-09-21')
    // 28 Dec 2025 is a Sunday, so the week's Monday (first column) is 22 Dec.
    expect(firstDate('28-Dec', { referenceDate: new Date(2026, 0, 10) })).toBe('2025-12-22')
    expect(firstDate('05-Jan', { referenceDate: new Date(2026, 11, 20) })).toBe('2027-01-04')
  })

  it('rolls into the next year when later weeks pass December', () => {
    const text = ['28-Dec\t5 km', '04-Jan\t6 km', '11-Jan\t7 km'].join('\n')
    const result = parse(text, { referenceDate: new Date(2026, 11, 20) })

    expect(result.plan?.workouts.map((w) => w.date)).toEqual([
      '2026-12-28',
      '2027-01-04',
      '2027-01-11',
    ])
  })

  it('honours an explicit year', () => {
    // 22 Sep 2025 is a Monday.
    expect(firstDate('22-Sep-2025')).toBe('2025-09-22')
    expect(firstDate('22/09/2025')).toBe('2025-09-22')
    expect(firstDate('2025-09-22')).toBe('2025-09-22')
    expect(firstDate('22.09.25')).toBe('2025-09-22')
  })

  it('accepts numeric day-first week starts', () => {
    expect(firstDate('21/09')).toBe('2026-09-21')
    expect(firstDate('21.09')).toBe('2026-09-21')
  })

  it('anchors days to the Monday of the week, so any start weekday works', () => {
    // 23 Sep 2026 is a Wednesday: Mon col -> 21 Sep, Wed col -> 23 Sep.
    const result = parse('23-Sep\tMon text\t\tWed text')

    expect(result.plan?.workouts.map((w) => w.date)).toEqual(['2026-09-21', '2026-09-23'])
  })

  it('handles a week that crosses a daylight-saving change', () => {
    const result = parse('26-Oct-2026\ta\tb\tc\td\te\tf\tg')

    expect(result.plan?.workouts.map((w) => w.date)).toEqual([
      '2026-10-26',
      '2026-10-27',
      '2026-10-28',
      '2026-10-29',
      '2026-10-30',
      '2026-10-31',
      '2026-11-01',
    ])
  })
})

describe('parsePlanCsv — file layout', () => {
  it('works without a header row', () => {
    const result = parse('21-Sep\t5 km\t6 km')

    expect(result.errors).toEqual([])
    expect(result.plan?.workouts).toHaveLength(2)
  })

  it('skips a header row in any language', () => {
    for (const header of [
      'Inicio\tLunes\tMartes',
      'Week of\tMon\tTue',
      'Semaine\tLun\tMar',
      '開始\t月\t火',
    ]) {
      const result = parse(`${header}\n21-Sep\t5 km\t6 km`)

      expect(result.errors).toEqual([])
      expect(result.plan?.workouts).toHaveLength(2)
    }
  })

  it('parses semicolon- and comma-delimited files (quote cells that contain commas)', () => {
    expect(summary('21-Sep;5 km;21,1 km')).toEqual(['2026-09-21 5 km', '2026-09-22 21,1 km'])
    expect(summary('21-Sep,5 km,"21,1 km"')).toEqual(['2026-09-21 5 km', '2026-09-22 21,1 km'])
  })

  it('handles CRLF line endings and a byte-order mark', () => {
    const result = parse('﻿Inicio\tLunes\r\n21-Sep\t5 km\r\n28-Sep\t6 km')

    expect(result.errors).toEqual([])
    expect(result.plan?.duration).toBe(2)
  })

  it('treats missing trailing cells as blank days', () => {
    expect(summary('21-Sep\t5 km')).toEqual(['2026-09-21 5 km'])
  })

  it('ignores columns beyond the seven weekdays', () => {
    expect(summary('21-Sep\ta\tb\tc\td\te\tf\tg\tnotes column')).toHaveLength(7)
  })

  it('skips blank lines', () => {
    const result = parse('21-Sep\t5 km\n\n\n28-Sep\t6 km')

    expect(result.errors).toEqual([])
    expect(result.plan?.duration).toBe(2)
  })

  it('counts a week with only rest or blanks toward the duration', () => {
    const result = parse('21-Sep\t5 km\n28-Sep\tDescanso\t—\n05-Oct\t6 km')

    expect(result.plan?.duration).toBe(3)
    expect(result.plan?.workouts.map((w) => w.week)).toEqual([1, 3])
  })

  it('returns no plan for empty text', () => {
    expect(parse('')).toEqual({ plan: null, restDayCount: 0, errors: [] })
    expect(parse(' \n\n ').plan).toBeNull()
  })

  it('returns no plan for a header and nothing else', () => {
    expect(parse('Inicio\tLunes\tMartes').plan).toBeNull()
  })

  it('returns no plan when every day is rest', () => {
    const result = parse('21-Sep\tDescanso\tDescanso')

    expect(result.plan).toBeNull()
    expect(result.restDayCount).toBe(2)
  })
})

describe('parsePlanCsv — errors', () => {
  it('reports a week start it cannot read, with its line number, and keeps the other weeks', () => {
    const result = parse('Inicio\tLunes\n21-Sep\t5 km\noops\t6 km\n05-Oct\t7 km')

    expect(result.errors).toEqual([{ line: 3, message: 'Unrecognised week start "oops"' }])
    expect(result.plan?.workouts.map((w) => w.name)).toEqual(['5 km', '7 km'])
  })

  it('reports an unknown month name instead of treating the row as a header', () => {
    const result = parse('18-Foo\t5 km\n21-Sep\t6 km')

    expect(result.errors).toEqual([{ line: 1, message: 'Unrecognised week start "18-Foo"' }])
    expect(result.plan?.workouts.map((w) => w.name)).toEqual(['6 km'])
  })

  it('reports a date that does not exist', () => {
    const result = parse('31-Feb-2026\t5 km\n21-Sep\t6 km')

    expect(result.errors).toEqual([{ line: 1, message: '"31-Feb-2026" is not a real date' }])
    expect(result.plan?.workouts).toHaveLength(1)
  })

  it('reports a year-less 29 Feb that has no valid year in range', () => {
    const result = parse('21-Sep\t5 km\n29-Feb\t6 km', { referenceDate: new Date(2026, 8, 1) })

    expect(result.errors).toHaveLength(1)
    expect(result.errors[0].message).toBe('"29-Feb" is not a real date')
  })

  it('does not count rows with errors toward the plan length', () => {
    const result = parse('21-Sep\t5 km\noops\t6 km\n28-Sep\t7 km')

    expect(result.plan?.duration).toBe(2)
    expect(result.plan?.workouts.map((w) => w.week)).toEqual([1, 2])
  })
})
