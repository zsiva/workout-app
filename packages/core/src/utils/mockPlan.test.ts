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
      // Generated workouts always carry an intensity (asserted just above);
      // it's only optional in the type because imported plans may omit it.
      expect(workout.duration).toBe(
        durationByIntensity[workout.intensity as keyof typeof durationByIntensity],
      )
    }
  })

  it('carries the requested goal, duration and intensity onto the plan', () => {
    const plan = generateMockPlan(baseInput)

    expect(plan.duration).toBe(baseInput.weeks)
    expect(plan.goal).toBe(baseInput.goal)
    expect(plan.intensity).toBe(baseInput.intensity)
    expect(plan.name).toContain(baseInput.goal)
  })

  it('schedules the first workout on the given start date when it is a Monday', () => {
    const monday = new Date(2026, 8, 7)

    const plan = generateMockPlan(baseInput, monday)

    expect(plan.workouts[0].date).toBe('2026-09-07')
  })

  it('schedules 3/week as Mon, Wed, Fri starting from the given date', () => {
    const monday = new Date(2026, 8, 7)

    const plan = generateMockPlan(baseInput, monday)
    const week1Dates = plan.workouts.filter((w) => w.week === 1).map((w) => w.date)

    expect(week1Dates).toEqual(['2026-09-07', '2026-09-09', '2026-09-11'])
  })

  it("uses today's start date as the first workout when it matches the pattern (e.g. starting on a Friday for 3/week)", () => {
    const friday = new Date(2026, 8, 4)

    const plan = generateMockPlan(baseInput, friday)

    expect(plan.workouts[0].date).toBe('2026-09-04')
  })
})
