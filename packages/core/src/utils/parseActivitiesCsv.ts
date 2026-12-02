import { ACTIVITY_TYPES, type ActivityInput, type ActivityType } from '../types/activity'
import { readCsvRows, type CsvRowError } from './csv'
import { toLocalIsoDate } from './dateUtils'
import { isRealDate, parseDateParts } from './dateParts'

export interface ParsedActivitiesCsv {
  activities: ActivityInput[]
  errors: CsvRowError[]
}

export interface ParseActivitiesCsvOptions {
  // Used to resolve dates written without a year (e.g. "22.11").
  referenceDate?: Date
  // Used when a row has no type cell.
  defaultType?: ActivityType
}

type RowResult = { activity: ActivityInput } | { error: string }

const DISTANCE = /^\d+(?:[.,]\d+)?$/
const TIME_LIKE = /^\d+:\d+(?::\d+)?$/
const HOURS_MINUTES_SECONDS = /^(\d+):([0-5]\d):([0-5]\d)$/
const HEADER_FIRST_CELL = /^date\b/i

// A 29 Feb with no year can be up to 8 years back (e.g. 2096 -> 2088).
const MAX_YEARS_BACK = 8

const resolveYearlessDate = (day: number, month: number, referenceDate: Date): string | null => {
  const today = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate(),
  )

  for (let year = today.getFullYear(); year > today.getFullYear() - MAX_YEARS_BACK; year--) {
    if (isRealDate(year, month, day) && new Date(year, month - 1, day) <= today) {
      return toLocalIsoDate(new Date(year, month - 1, day))
    }
  }

  return null
}

// Day-first dates (see parseDateParts). With no year, picks the most recent
// matching date that isn't in the future.
const parseDate = (cell: string, referenceDate: Date): string | null => {
  const parts = parseDateParts(cell)

  if (parts === null) {
    return null
  }

  if (parts.year === undefined) {
    return resolveYearlessDate(parts.day, parts.month, referenceDate)
  }

  return isRealDate(parts.year, parts.month, parts.day)
    ? toLocalIsoDate(new Date(parts.year, parts.month - 1, parts.day))
    : null
}

// Accepts "." or "," as the decimal separator.
const parseDistanceKm = (cell: string): number | null => {
  if (!DISTANCE.test(cell)) {
    return null
  }

  const distanceKm = Number(cell.replace(',', '.'))

  return distanceKm > 0 ? distanceKm : null
}

// H:MM:SS -> total seconds, kept exactly.
const parseDurationSeconds = (cell: string): number | null => {
  const match = HOURS_MINUTES_SECONDS.exec(cell)

  if (!match) {
    return null
  }

  const totalSeconds = Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3])

  return totalSeconds > 0 ? totalSeconds : null
}

// Matches either the stored value ("run") or the label ("Running"), case-insensitive.
const resolveType = (cell: string): ActivityType | null => {
  const wanted = cell.toLowerCase()
  const match = ACTIVITY_TYPES.find(
    (type) => type.value === wanted || type.label.toLowerCase() === wanted,
  )

  return match ? match.value : null
}

// Cells after date and distance are matched by content, not position: the
// one that looks like a time is the total time, the first other non-empty one
// is the type. That tolerates blank columns and either column order.
const parseRow = (cells: string[], referenceDate: Date, defaultType: ActivityType): RowResult => {
  const [dateCell = '', distanceCell = '', ...rest] = cells

  const date = parseDate(dateCell, referenceDate)

  if (date === null) {
    return { error: `Unrecognised date "${dateCell}"` }
  }

  const distanceKm = parseDistanceKm(distanceCell)

  if (distanceKm === null) {
    return { error: `Invalid distance "${distanceCell}"` }
  }

  const timeCell = rest.find((cell) => TIME_LIKE.test(cell))

  if (timeCell === undefined) {
    return { error: 'Missing total time (expected H:MM:SS)' }
  }

  const durationSeconds = parseDurationSeconds(timeCell)

  if (durationSeconds === null) {
    return { error: `Invalid total time "${timeCell}" (expected H:MM:SS, greater than zero)` }
  }

  const typeCell = rest.find((cell) => cell !== '' && !TIME_LIKE.test(cell))

  if (typeCell === undefined) {
    return { activity: { date, distanceKm, durationSeconds, type: defaultType } }
  }

  const type = resolveType(typeCell)

  if (type === null) {
    return { error: `Unknown type "${typeCell}"` }
  }

  return { activity: { date, distanceKm, durationSeconds, type } }
}

export const parseActivitiesCsv = (
  text: string,
  options: ParseActivitiesCsvOptions = {},
): ParsedActivitiesCsv => {
  const { referenceDate = new Date(), defaultType = 'other' } = options

  const activities: ActivityInput[] = []
  const errors: CsvRowError[] = []

  readCsvRows(text).forEach(({ line, cells }, index) => {
    if (index === 0 && HEADER_FIRST_CELL.test(cells[0])) {
      return
    }

    const result = parseRow(cells, referenceDate, defaultType)

    if ('error' in result) {
      errors.push({ line, message: result.error })
    } else {
      activities.push(result.activity)
    }
  })

  return { activities, errors }
}
