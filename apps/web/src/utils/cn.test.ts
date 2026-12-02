import { cn } from './cn'

describe('cn', () => {
  it('joins plain class names', () => {
    expect(cn('flex', 'gap-2')).toBe('flex gap-2')
  })

  it('drops falsy values', () => {
    expect(cn('flex', false && 'hidden', null, undefined, 'gap-2')).toBe('flex gap-2')
  })

  it('applies conditional classes from objects', () => {
    expect(cn('base', { active: true, disabled: false })).toBe('base active')
  })

  it('resolves conflicting tailwind utilities, keeping the last one', () => {
    expect(cn('px-2', 'px-4')).toBe('px-4')
  })
})
