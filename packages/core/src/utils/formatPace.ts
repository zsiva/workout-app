// Average pace in whole seconds per km, or null when it can't be computed
// (zero/negative distance or duration).
export const calculatePaceSecondsPerKm = (
  distanceKm: number,
  durationSeconds: number,
): number | null => {
  if (distanceKm <= 0 || durationSeconds <= 0) {
    return null
  }

  return Math.round(durationSeconds / distanceKm)
}

// Whole seconds -> "M:SS". Callers round first, so e.g. 5:59.6 is already 6:00
// by the time it gets here and never shows as 5:60.
export const formatPaceSeconds = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60

  return `${minutes}:${String(seconds).padStart(2, '0')}`
}

export const formatPace = (distanceKm: number, durationSeconds: number): string | null => {
  const secondsPerKm = calculatePaceSecondsPerKm(distanceKm, durationSeconds)

  return secondsPerKm === null ? null : formatPaceSeconds(secondsPerKm)
}
