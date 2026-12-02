// Activity durations are stored in seconds: whole seconds -> "HH:MM:SS".
export const formatDurationSeconds = (totalSeconds: number): string => {
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  return [hours, minutes, seconds].map((part) => String(part).padStart(2, '0')).join(':')
}

export const hmsToSeconds = (hours: number, minutes: number, seconds: number): number =>
  hours * 3600 + minutes * 60 + seconds
