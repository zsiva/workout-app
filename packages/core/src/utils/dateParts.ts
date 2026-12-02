export interface DateParts {
  day: number
  month: number
  // Absent when the text had no year (e.g. "22.11" or "18-Sep").
  year?: number
}

const ISO_DATE = /^(\d{4})-(\d{1,2})-(\d{1,2})$/
const NUMERIC_DAY_FIRST = /^(\d{1,2})[./-](\d{1,2})(?:[./-](\d{2}|\d{4}))?$/
const NAMED_MONTH_DAY_FIRST = /^(\d{1,2})[./\s-]+(\p{L}{3,})\.?(?:[./\s-]+(\d{2}|\d{4}))?$/u

// Keyed by the first three letters of the month name, lowercased and with
// accents removed, so "Sep", "Sept." and "septiembre" all hit "sep". Covers
// English and Spanish, plus the abbreviations that Portuguese, Italian and
// German share with them.
const MONTH_BY_PREFIX: Record<string, number> = {
  jan: 1,
  ene: 1,
  gen: 1,
  feb: 2,
  fev: 2,
  mar: 3,
  apr: 4,
  abr: 4,
  may: 5,
  mai: 5,
  mag: 5,
  jun: 6,
  giu: 6,
  jul: 7,
  lug: 7,
  aug: 8,
  ago: 8,
  sep: 9,
  set: 9,
  oct: 10,
  okt: 10,
  out: 10,
  ott: 10,
  nov: 11,
  dec: 12,
  dic: 12,
  dez: 12,
}

const monthFromName = (name: string): number | undefined => {
  const prefix = name.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().slice(0, 3)

  return MONTH_BY_PREFIX[prefix]
}

const toFullYear = (yearCell: string): number =>
  yearCell.length === 2 ? 2000 + Number(yearCell) : Number(yearCell)

const inRange = (day: number, month: number): boolean =>
  month >= 1 && month <= 12 && day >= 1 && day <= 31

// Day-first only: 2026-11-22, 22.11.2026, 22/11/26, 22-11, 22-Sep, 05-oct-2026,
// "18 septiembre". Returns null for anything else or for a day/month that
// can't exist; whether the exact calendar date is real is `isRealDate`'s job.
export const parseDateParts = (cell: string): DateParts | null => {
  const iso = ISO_DATE.exec(cell)

  if (iso) {
    const [year, month, day] = [Number(iso[1]), Number(iso[2]), Number(iso[3])]

    return inRange(day, month) ? { day, month, year } : null
  }

  const numeric = NUMERIC_DAY_FIRST.exec(cell)

  if (numeric) {
    const [day, month] = [Number(numeric[1]), Number(numeric[2])]

    if (!inRange(day, month)) {
      return null
    }

    return numeric[3] === undefined ? { day, month } : { day, month, year: toFullYear(numeric[3]) }
  }

  const named = NAMED_MONTH_DAY_FIRST.exec(cell)

  if (named) {
    const day = Number(named[1])
    const month = monthFromName(named[2])

    if (month === undefined || !inRange(day, month)) {
      return null
    }

    return named[3] === undefined ? { day, month } : { day, month, year: toFullYear(named[3]) }
  }

  return null
}

export const isRealDate = (year: number, month: number, day: number): boolean => {
  const date = new Date(year, month - 1, day)

  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day
}
