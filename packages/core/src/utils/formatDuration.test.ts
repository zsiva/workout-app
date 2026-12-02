import { formatDuration, formatDurationSeconds, hmsToSeconds } from './formatDuration'

describe('formatDuration', () => {
  it('formats zero minutes', () => {
    expect(formatDuration(0)).toBe('00:00')
  })

  it('formats minutes under an hour', () => {
    expect(formatDuration(45)).toBe('00:45')
  })

  it('formats exactly one hour', () => {
    expect(formatDuration(60)).toBe('01:00')
  })

  it('formats hours and minutes together', () => {
    expect(formatDuration(125)).toBe('02:05')
  })

  it('pads single-digit minutes', () => {
    expect(formatDuration(63)).toBe('01:03')
  })

  it('does not pad hours beyond two digits', () => {
    expect(formatDuration(600)).toBe('10:00')
  })
})

describe('formatDurationSeconds', () => {
  it('formats zero', () => {
    expect(formatDurationSeconds(0)).toBe('00:00:00')
  })

  it('formats seconds only', () => {
    expect(formatDurationSeconds(45)).toBe('00:00:45')
  })

  it('formats minutes and seconds', () => {
    expect(formatDurationSeconds(2532)).toBe('00:42:12')
  })

  it('formats hours, minutes and seconds', () => {
    expect(formatDurationSeconds(3661)).toBe('01:01:01')
  })

  it('rolls exactly one hour over cleanly', () => {
    expect(formatDurationSeconds(3600)).toBe('01:00:00')
  })

  it('does not pad hours beyond two digits', () => {
    expect(formatDurationSeconds(100 * 3600)).toBe('100:00:00')
  })
})

describe('hmsToSeconds', () => {
  it('combines hours, minutes and seconds', () => {
    expect(hmsToSeconds(1, 2, 3)).toBe(3723)
  })

  it('handles each part on its own', () => {
    expect(hmsToSeconds(2, 0, 0)).toBe(7200)
    expect(hmsToSeconds(0, 42, 0)).toBe(2520)
    expect(hmsToSeconds(0, 0, 45)).toBe(45)
  })

  it('does not require minutes or seconds to be under 60', () => {
    expect(hmsToSeconds(0, 75, 0)).toBe(4500)
    expect(hmsToSeconds(0, 0, 90)).toBe(90)
  })

  it('returns 0 for all zeros', () => {
    expect(hmsToSeconds(0, 0, 0)).toBe(0)
  })

  it('round-trips with formatDurationSeconds', () => {
    expect(formatDurationSeconds(hmsToSeconds(0, 42, 12))).toBe('00:42:12')
  })
})
