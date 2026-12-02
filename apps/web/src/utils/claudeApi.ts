import type { PlanFormInput, WorkoutPlan } from '@workout-app/core'

export class PlanGenerationError extends Error {}

export const generatePlan = async (input: PlanFormInput): Promise<WorkoutPlan> => {
  const response = await fetch('/api/generate-plan', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })

  if (!response.ok) {
    const body = await response.json().catch(() => null)
    throw new PlanGenerationError(body?.error ?? `Plan generation failed (${response.status})`)
  }

  return (await response.json()) as WorkoutPlan
}
