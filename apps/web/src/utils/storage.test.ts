import { clearPlan, loadActivities, loadPlan, saveActivities, savePlan } from './storage'
import type { WorkoutPlan, Activity } from '@workout-app/core'

const samplePlan: WorkoutPlan = {
  id: 'plan-1',
  name: 'Endurance builder',
  duration: 4,
  goal: 'build endurance',
  intensity: 'moderate',
  createdAt: '2026-01-01T00:00:00.000Z',
  workouts: [
    {
      id: 'w1',
      week: 1,
      day: 1,
      name: 'Easy run',
      duration: 30,
      intensity: 'low',
      completed: false,
    },
  ],
}

const sampleActivities: Activity[] = [
  { id: 'a1', date: '2026-09-01', distanceKm: 5, durationSeconds: 1800, type: 'run' },
]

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

  it('returns an empty array when no activities are stored', () => {
    expect(loadActivities()).toEqual([])
  })

  it('saves and loads activities from localStorage', () => {
    saveActivities(sampleActivities)
    expect(loadActivities()).toEqual(sampleActivities)
  })

  it('returns an empty array for corrupted activities JSON', () => {
    localStorage.setItem('workout-app:activities', '{not valid json')
    expect(loadActivities()).toEqual([])
  })

  it('returns an empty array when the stored value is not a list', () => {
    localStorage.setItem('workout-app:activities', '{"id":"a1"}')
    expect(loadActivities()).toEqual([])
  })

  it('converts activities saved with durationMinutes to durationSeconds', () => {
    localStorage.setItem(
      'workout-app:activities',
      JSON.stringify([
        { id: 'old', date: '2026-09-01', distanceKm: 5, durationMinutes: 42, type: 'run' },
      ]),
    )

    expect(loadActivities()).toEqual([
      { id: 'old', date: '2026-09-01', distanceKm: 5, durationSeconds: 2520, type: 'run' },
    ])
  })

  it('leaves activities that already use durationSeconds untouched', () => {
    localStorage.setItem('workout-app:activities', JSON.stringify(sampleActivities))

    expect(loadActivities()).toEqual(sampleActivities)
  })

  it('migrates a mixed list one activity at a time', () => {
    localStorage.setItem(
      'workout-app:activities',
      JSON.stringify([
        { id: 'old', date: '2026-09-01', distanceKm: 5, durationMinutes: 30, type: 'run' },
        { id: 'new', date: '2026-09-02', distanceKm: 6, durationSeconds: 2532, type: 'run' },
      ]),
    )

    expect(loadActivities().map((a) => a.durationSeconds)).toEqual([1800, 2532])
  })
})
