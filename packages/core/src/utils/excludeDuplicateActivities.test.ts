import { excludeDuplicateActivities } from './excludeDuplicateActivities'
import type { Activity, ActivityInput } from '../types/activity'

const input = (overrides: Partial<ActivityInput> = {}): ActivityInput => ({
  date: '2026-11-22',
  distanceKm: 6,
  durationSeconds: 2520,
  type: 'run',
  ...overrides,
})

const existing = (overrides: Partial<ActivityInput> = {}): Activity => ({
  id: 'a1',
  ...input(overrides),
})

describe('excludeDuplicateActivities', () => {
  it('keeps everything when nothing matches', () => {
    const incoming = [input(), input({ date: '2026-11-23' })]

    expect(excludeDuplicateActivities([], incoming)).toEqual({
      activities: incoming,
      duplicateCount: 0,
    })
  })

  it('drops an incoming activity that matches an existing one on all four fields', () => {
    const result = excludeDuplicateActivities([existing()], [input()])

    expect(result).toEqual({ activities: [], duplicateCount: 1 })
  })

  it.each([
    ['date', { date: '2026-11-23' }],
    ['distance', { distanceKm: 6.5 }],
    ['duration', { durationSeconds: 2521 }],
    ['type', { type: 'bike' as const }],
  ])('keeps an activity that differs only by %s', (_field, overrides) => {
    const incoming = [input(overrides)]

    expect(excludeDuplicateActivities([existing()], incoming).activities).toEqual(incoming)
  })

  it('drops repeats within the incoming batch, keeping the first', () => {
    const result = excludeDuplicateActivities([], [input(), input(), input({ date: '2026-11-24' })])

    expect(result.activities).toEqual([input(), input({ date: '2026-11-24' })])
    expect(result.duplicateCount).toBe(1)
  })

  it('counts both existing-match and in-batch duplicates', () => {
    const result = excludeDuplicateActivities(
      [existing()],
      [input(), input({ date: '2026-12-01' }), input({ date: '2026-12-01' })],
    )

    expect(result.activities).toEqual([input({ date: '2026-12-01' })])
    expect(result.duplicateCount).toBe(2)
  })

  it('does not mutate its arguments', () => {
    const current = [existing()]
    const incoming = [input()]

    excludeDuplicateActivities(current, incoming)

    expect(current).toHaveLength(1)
    expect(incoming).toHaveLength(1)
  })

  it('handles empty input', () => {
    expect(excludeDuplicateActivities([existing()], [])).toEqual({
      activities: [],
      duplicateCount: 0,
    })
  })
})
