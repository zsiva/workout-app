import { groupWorkoutsByWeek } from './workouts'
import type { Workout } from '../types/workout'

const makeWorkout = (week: number, day: number): Workout => ({
  id: `${week}-${day}`,
  week,
  day,
  name: 'Run',
  duration: 30,
  intensity: 'moderate',
  completed: false,
})

describe('groupWorkoutsByWeek', () => {
  it('groups workouts under their week, sorted by day', () => {
    const workouts = [makeWorkout(1, 2), makeWorkout(1, 1), makeWorkout(2, 1)]

    expect(groupWorkoutsByWeek(workouts)).toEqual([
      { week: 1, workouts: [makeWorkout(1, 1), makeWorkout(1, 2)] },
      { week: 2, workouts: [makeWorkout(2, 1)] },
    ])
  })

  it('orders weeks ascending regardless of input order', () => {
    const workouts = [makeWorkout(3, 1), makeWorkout(1, 1), makeWorkout(2, 1)]

    expect(groupWorkoutsByWeek(workouts).map((g) => g.week)).toEqual([1, 2, 3])
  })

  it('returns an empty array for no workouts', () => {
    expect(groupWorkoutsByWeek([])).toEqual([])
  })
})
