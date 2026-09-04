// Monday-indexed weekday: 0=Mon, 1=Tue, ..., 6=Sun.
export const toMondayIndexedWeekday = (date: Date): number => (date.getDay() + 6) % 7

// Formats a Date using its LOCAL calendar components — not toISOString(),
// which converts to UTC first and can shift the date by a day near midnight
// in timezones behind UTC.
export const toLocalIsoDate = (date: Date): string => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

// Parses a YYYY-MM-DD string into a Date at local midnight — not `new
// Date(iso)`, which parses a date-only string as UTC midnight and can
// display as the previous day in timezones behind UTC.
export const parseLocalIsoDate = (iso: string): Date => {
  const [year, month, day] = iso.split('-').map(Number)

  return new Date(year, month - 1, day)
}
