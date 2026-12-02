import { toDigitsOnly } from './inputFilters'

describe('toDigitsOnly', () => {
  it('leaves digits untouched', () => {
    expect(toDigitsOnly('0123')).toBe('0123')
  })

  it('strips letters, spaces, signs and punctuation', () => {
    expect(toDigitsOnly('1e2.5')).toBe('125')
    expect(toDigitsOnly('-4 5')).toBe('45')
    expect(toDigitsOnly('a,b')).toBe('')
  })

  it('keeps leading zeros as typed', () => {
    expect(toDigitsOnly('08')).toBe('08')
  })

  it('returns an empty string for empty input', () => {
    expect(toDigitsOnly('')).toBe('')
  })
})
