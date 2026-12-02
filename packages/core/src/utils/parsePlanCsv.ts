import type { Workout, WorkoutPlan } from '../types/workout'
import { readCsvRows, type CsvRowError } from './csv'
import { isRealDate, parseDateParts, type DateParts } from './dateParts'
import { toLocalIsoDate, toMondayIndexedWeekday } from './dateUtils'

export interface ParsedPlanCsv {
  // Null when the file has no workouts at all.
  plan: WorkoutPlan | null
  // Days written as "Descanso", "Rest", "Pause"... (blank/"—" days aren't counted).
  restDayCount: number
  errors: CsvRowError[]
}

export interface ParsePlanCsvOptions {
  // Resolves week starts written without a year (e.g. "18-Sep").
  referenceDate?: Date
  planName?: string
}

const DAYS_PER_WEEK = 7

// A cell is a rest day when its FIRST word is one of these (accents and case
// ignored), so "Descanso activo" counts but a workout that merely mentions rest
// later on ("5×1 km, rest 2 min") is kept.
const REST_WORDS = new Set([
  'descanso',
  'descansar',
  'pausa',
  'pause',
  'rest',
  'repos',
  'ruhe',
  'ruhetag',
  'riposo',
])

// Emoji and other symbols/pictographs (and the glue that joins them).
const NON_PLAIN_TEXT = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{So}‍️⃣]/gu
const HAS_LETTER_OR_DIGIT = /[\p{L}\p{N}]/u
const FIRST_WORD = /^\p{L}+/u

// Temporary, like the other inlined id generators — replace with server ids.
const generateId = (): string => `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`

// Keeps the text as written (any language) minus icons, extra spaces and
// symbols — "💪 Fuerza " becomes "Fuerza".
const toPlainText = (cell: string): string =>
  cell.replace(NON_PLAIN_TEXT, '').replace(/\s+/g, ' ').trim()

const isRestDay = (text: string): boolean => {
  const firstWord = FIRST_WORD.exec(text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase())

  return firstWord !== null && REST_WORDS.has(firstWord[0])
}

const toLocalDate = (year: number, month: number, day: number): Date =>
  new Date(year, month - 1, day)

// With no year: the first week start takes whichever year puts it closest to
// the reference date; each later one stays in the previous year unless that
// would move backwards (Dec -> Jan), then it rolls into the next.
const resolveWeekStart = (
  { day, month, year }: DateParts,
  previous: Date | null,
  referenceDate: Date,
): Date | null => {
  if (year !== undefined) {
    return isRealDate(year, month, day) ? toLocalDate(year, month, day) : null
  }

  if (previous === null) {
    const reference = toLocalDate(
      referenceDate.getFullYear(),
      referenceDate.getMonth() + 1,
      referenceDate.getDate(),
    )
    const candidates = [-1, 0, 1]
      .map((offset) => referenceDate.getFullYear() + offset)
      .filter((candidateYear) => isRealDate(candidateYear, month, day))
      .map((candidateYear) => toLocalDate(candidateYear, month, day))

    if (candidates.length === 0) {
      return null
    }

    return candidates.reduce((closest, candidate) =>
      Math.abs(candidate.getTime() - reference.getTime()) <
      Math.abs(closest.getTime() - reference.getTime())
        ? candidate
        : closest,
    )
  }

  let candidateYear = previous.getFullYear()

  if (!isRealDate(candidateYear, month, day)) {
    return null
  }

  if (toLocalDate(candidateYear, month, day) < previous) {
    candidateYear += 1
  }

  return isRealDate(candidateYear, month, day) ? toLocalDate(candidateYear, month, day) : null
}

const mondayOnOrBefore = (date: Date): Date => {
  const monday = new Date(date)
  monday.setDate(date.getDate() - toMondayIndexedWeekday(date))

  return monday
}

// The header row is the first row if its week-start cell has no digits
// ("Inicio", "Week of"...). A first row with a mangled date still has digits,
// so it's reported as an error instead of silently skipped.
const isHeaderRow = (index: number, weekStartCell: string): boolean =>
  index === 0 && !/\d/.test(weekStartCell)

// One row per week: [week start, Mon, Tue, Wed, Thu, Fri, Sat, Sun] — each day
// cell is free text, in any language. Dates come from the week start's Monday
// (so a first row starting on a Friday still puts Friday's text on that Friday).
// Rest days and blank/"—" days produce no workout; extra columns are ignored.
export const parsePlanCsv = (text: string, options: ParsePlanCsvOptions = {}): ParsedPlanCsv => {
  const { referenceDate = new Date(), planName = 'Imported plan' } = options

  const workouts: Workout[] = []
  const errors: CsvRowError[] = []
  let restDayCount = 0
  let weekCount = 0
  let previousWeekStart: Date | null = null

  readCsvRows(text).forEach(({ line, cells }, index) => {
    const [weekStartCell = '', ...dayCells] = cells

    if (isHeaderRow(index, weekStartCell)) {
      return
    }

    const parts = parseDateParts(weekStartCell)

    if (parts === null) {
      errors.push({ line, message: `Unrecognised week start "${weekStartCell}"` })
      return
    }

    const weekStart = resolveWeekStart(parts, previousWeekStart, referenceDate)

    if (weekStart === null) {
      errors.push({ line, message: `"${weekStartCell}" is not a real date` })
      return
    }

    previousWeekStart = weekStart
    weekCount += 1

    const monday = mondayOnOrBefore(weekStart)

    for (let dayIndex = 0; dayIndex < DAYS_PER_WEEK; dayIndex++) {
      const name = toPlainText(dayCells[dayIndex] ?? '')

      if (!HAS_LETTER_OR_DIGIT.test(name)) {
        continue
      }

      if (isRestDay(name)) {
        restDayCount += 1
        continue
      }

      const date = new Date(monday)
      date.setDate(monday.getDate() + dayIndex)

      workouts.push({
        id: generateId(),
        week: weekCount,
        day: dayIndex + 1,
        date: toLocalIsoDate(date),
        name,
        completed: false,
      })
    }
  })

  if (workouts.length === 0) {
    return { plan: null, restDayCount, errors }
  }

  return {
    plan: {
      id: generateId(),
      name: planName,
      duration: weekCount,
      goal: '',
      workouts,
      createdAt: new Date().toISOString(),
    },
    restDayCount,
    errors,
  }
}
