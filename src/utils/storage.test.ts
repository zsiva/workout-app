import { clearPlan, loadPlan, savePlan } from './storage'
import type { WorkoutPlan } from '../types/workout'

const samplePlan: WorkoutPlan = {
  id: 'plan-1',
  name: 'Endurance builder',
  duration: 4,
  goal: 'build endurance',
  intensity: 'moderate',
  createdAt: '2026-01-01T00:00:00.000Z',
  workouts: [
    { id: 'w1', week: 1, day: 1, name: 'Easy run', duration: 30, intensity: 'low', completed: false },
  ],
}

describe('storage utils', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('returns null when no plan is stored', () => {
    expect(loadPlan()).toBeNull()
  })

  it('saves and loads a plan from localStorage', () => {
    savePlan(samplePlan)
    expect(loadPlan()).toEqual(samplePlan)
  })

  it('clears the stored plan', () => {
    savePlan(samplePlan)
    clearPlan()
    expect(loadPlan()).toBeNull()
  })

  it('returns null for corrupted JSON', () => {
    localStorage.setItem('workout-app:plan', '{not valid json')
    expect(loadPlan()).toBeNull()
  })
})
