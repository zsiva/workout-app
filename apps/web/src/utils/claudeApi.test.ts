import { generatePlan, PlanGenerationError } from './claudeApi'
import type { PlanFormInput, WorkoutPlan } from '@workout-app/core'

const input: PlanFormInput = {
  weeks: 1,
  goal: 'build endurance',
  intensity: 'moderate',
  workoutsPerWeek: 2,
}

const mockPlan: WorkoutPlan = {
  id: 'plan-1',
  name: 'Endurance builder',
  duration: 1,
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

describe('generatePlan', () => {
  beforeEach(() => {
    globalThis.fetch = jest.fn()
  })

  it('returns the parsed plan on success', async () => {
    ;(globalThis.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockPlan,
    })

    const result = await generatePlan(input)

    expect(globalThis.fetch).toHaveBeenCalledWith(
      '/api/generate-plan',
      expect.objectContaining({ method: 'POST' }),
    )
    expect(result).toEqual(mockPlan)
  })

  it('throws PlanGenerationError when the request fails', async () => {
    ;(globalThis.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      status: 502,
      json: async () => ({ error: 'Claude is unavailable' }),
    })

    await expect(generatePlan(input)).rejects.toThrow(PlanGenerationError)
    await expect(generatePlan(input)).rejects.toThrow('Claude is unavailable')
  })
})
