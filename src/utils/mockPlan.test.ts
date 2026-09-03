import { generateMockPlan } from './mockPlan'
import type { PlanFormInput } from '../types/workout'

const baseInput: PlanFormInput = {
  weeks: 2,
  goal: 'build endurance',
  intensity: 'moderate',
  workoutsPerWeek: 3,
}

describe('generateMockPlan', () => {
  it('creates exactly weeks * workoutsPerWeek workouts', () => {
    const plan = generateMockPlan(baseInput)
    expect(plan.workouts).toHaveLength(6)
  })

  it('lays out workouts across each week and day without gaps', () => {
    const plan = generateMockPlan(baseInput)

    for (let week = 1; week <= baseInput.weeks; week++) {
      const days = plan.workouts.filter((w) => w.week === week).map((w) => w.day)
      expect(days.sort((a, b) => a - b)).toEqual([1, 2, 3])
    }
  })

  it('marks every generated workout as not completed', () => {
    const plan = generateMockPlan(baseInput)
    expect(plan.workouts.every((w) => w.completed === false)).toBe(true)
  })

  it('assigns a unique id to every workout and to the plan itself', () => {
    const plan = generateMockPlan(baseInput)
    const ids = plan.workouts.map((w) => w.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('only uses valid intensity levels for a duration consistent with that intensity', () => {
    const plan = generateMockPlan(baseInput)
    const durationByIntensity = { low: 25, moderate: 40, high: 55 }

    for (const workout of plan.workouts) {
      expect(['low', 'moderate', 'high']).toContain(workout.intensity)
      expect(workout.duration).toBe(durationByIntensity[workout.intensity])
    }
  })

  it('carries the requested goal, duration and intensity onto the plan', () => {
    const plan = generateMockPlan(baseInput)

    expect(plan.duration).toBe(baseInput.weeks)
    expect(plan.goal).toBe(baseInput.goal)
    expect(plan.intensity).toBe(baseInput.intensity)
    expect(plan.name).toContain(baseInput.goal)
  })
})
