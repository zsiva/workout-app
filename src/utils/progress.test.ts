import {
  getCompletedCount,
  getCompletionPercent,
  getCurrentStreak,
  getWeeklySummary,
} from './progress'
import type { Workout, WorkoutPlan } from '../types/workout'

const makeWorkout = (overrides: Partial<Workout>): Workout => ({
  id: `${overrides.week}-${overrides.day}`,
  week: 1,
  day: 1,
  name: 'Run',
  duration: 30,
  intensity: 'moderate',
  completed: false,
  ...overrides,
})

const makePlan = (workouts: Workout[]): WorkoutPlan => ({
  id: 'plan-1',
  name: 'Test plan',
  duration: 1,
  goal: 'test',
  intensity: 'moderate',
  createdAt: '2026-01-01T00:00:00.000Z',
  workouts,
})

describe('getCompletedCount', () => {
  it('counts only completed workouts', () => {
    const plan = makePlan([
      makeWorkout({ day: 1, completed: true }),
      makeWorkout({ day: 2, completed: false }),
      makeWorkout({ day: 3, completed: true }),
    ])

    expect(getCompletedCount(plan)).toBe(2)
  })

  it('returns 0 for an empty plan', () => {
    expect(getCompletedCount(makePlan([]))).toBe(0)
  })
})

describe('getCompletionPercent', () => {
  it('returns 0 for an empty plan', () => {
    expect(getCompletionPercent(makePlan([]))).toBe(0)
  })

  it('rounds to the nearest whole percent', () => {
    const plan = makePlan([
      makeWorkout({ day: 1, completed: true }),
      makeWorkout({ day: 2, completed: false }),
      makeWorkout({ day: 3, completed: false }),
    ])

    expect(getCompletionPercent(plan)).toBe(33)
  })

  it('returns 100 when every workout is completed', () => {
    const plan = makePlan([
      makeWorkout({ day: 1, completed: true }),
      makeWorkout({ day: 2, completed: true }),
    ])

    expect(getCompletionPercent(plan)).toBe(100)
  })
})

describe('getWeeklySummary', () => {
  it('groups totals and completions by week, sorted ascending', () => {
    const plan = makePlan([
      makeWorkout({ week: 2, day: 1, completed: true }),
      makeWorkout({ week: 1, day: 1, completed: true }),
      makeWorkout({ week: 1, day: 2, completed: false }),
    ])

    expect(getWeeklySummary(plan)).toEqual([
      { week: 1, total: 2, completed: 1 },
      { week: 2, total: 1, completed: 1 },
    ])
  })

  it('returns an empty array for an empty plan', () => {
    expect(getWeeklySummary(makePlan([]))).toEqual([])
  })
})

describe('getCurrentStreak', () => {
  it('counts consecutive completed workouts ending at the most recent one', () => {
    const plan = makePlan([
      makeWorkout({ week: 1, day: 1, completed: true }),
      makeWorkout({ week: 1, day: 2, completed: false }),
      makeWorkout({ week: 1, day: 3, completed: true }),
      makeWorkout({ week: 2, day: 1, completed: true }),
    ])

    expect(getCurrentStreak(plan)).toBe(2)
  })

  it('returns 0 when the most recent workout is not completed', () => {
    const plan = makePlan([
      makeWorkout({ week: 1, day: 1, completed: true }),
      makeWorkout({ week: 1, day: 2, completed: false }),
    ])

    expect(getCurrentStreak(plan)).toBe(0)
  })

  it('is unaffected by input order (sorts by week then day)', () => {
    const plan = makePlan([
      makeWorkout({ week: 2, day: 1, completed: true }),
      makeWorkout({ week: 1, day: 1, completed: true }),
    ])

    expect(getCurrentStreak(plan)).toBe(2)
  })

  it('returns 0 for an empty plan', () => {
    expect(getCurrentStreak(makePlan([]))).toBe(0)
  })
})
