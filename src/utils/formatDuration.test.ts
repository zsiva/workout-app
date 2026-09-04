import { formatDuration } from './formatDuration'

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
