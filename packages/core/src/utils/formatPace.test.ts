import { calculatePaceSecondsPerKm, formatPace, formatPaceSeconds } from './formatPace'

describe('calculatePaceSecondsPerKm', () => {
  it('returns whole seconds per km', () => {
    expect(calculatePaceSecondsPerKm(10, 3000)).toBe(300)
    // 0:42:12 over 6.05 km = 418.51 s/km
    expect(calculatePaceSecondsPerKm(6.05, 2532)).toBe(419)
  })

  it('returns null when it cannot be computed', () => {
    expect(calculatePaceSecondsPerKm(0, 1800)).toBeNull()
    expect(calculatePaceSecondsPerKm(5, 0)).toBeNull()
    expect(calculatePaceSecondsPerKm(-1, 1800)).toBeNull()
  })
})

describe('formatPaceSeconds', () => {
  it('formats seconds as M:SS', () => {
    expect(formatPaceSeconds(417)).toBe('6:57')
    expect(formatPaceSeconds(360)).toBe('6:00')
  })

  it('pads single-digit seconds', () => {
    expect(formatPaceSeconds(365)).toBe('6:05')
  })

  it('handles sub-minute and over-10-minute paces', () => {
    expect(formatPaceSeconds(48)).toBe('0:48')
    expect(formatPaceSeconds(750)).toBe('12:30')
  })
})

describe('formatPace', () => {
  it('formats an even pace', () => {
    expect(formatPace(10, 3000)).toBe('5:00')
  })

  it('formats a fractional pace to whole seconds', () => {
    // 0:42:12 / 6.05 km = 418.51 s/km -> 419 s
    expect(formatPace(6.05, 2532)).toBe('6:59')
  })

  it('pads single-digit seconds', () => {
    // 1860 s / 5 km = 372 s/km; 1811 s / 5 km = 362.2 s/km
    expect(formatPace(5, 1860)).toBe('6:12')
    expect(formatPace(5, 1811)).toBe('6:02')
  })

  it('carries rounded seconds into the minute instead of showing :60', () => {
    // 3596 s / 10 km = 359.6 s/km (5:59.6) -> 360 s
    expect(formatPace(10, 3596)).toBe('6:00')
  })

  it('handles paces slower than 10 min/km and faster than 1 min/km', () => {
    expect(formatPace(2, 1500)).toBe('12:30')
    expect(formatPace(10, 480)).toBe('0:48')
  })

  it('handles a sub-1 km distance', () => {
    expect(formatPace(0.5, 240)).toBe('8:00')
  })

  it.each([
    [0, 1800],
    [-5, 1800],
    [5, 0],
    [5, -600],
    [0, 0],
  ])('returns null for distance %p km and duration %p s', (distanceKm, durationSeconds) => {
    expect(formatPace(distanceKm, durationSeconds)).toBeNull()
  })
})
