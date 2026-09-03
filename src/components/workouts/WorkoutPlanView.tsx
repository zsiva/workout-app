import { useState } from 'react'
import { usePlan } from '../../context/PlanContext'
import { PlanForm } from './PlanForm'
import { WeeklyBreakdown } from './WeeklyBreakdown'
import { Button } from '../ui/Button'
import { generateMockPlan } from '../../utils/mockPlan'
import type { PlanFormInput } from '../../types/workout'

export const WorkoutPlanView = () => {
  const { plan, setPlan, toggleWorkout } = usePlan()
  const [showPlanForm, setShowPlanForm] = useState(false)

  const handleGeneratePlan = (input: PlanFormInput) => {
    setPlan(generateMockPlan(input))
  }

  if (plan) {
    return <WeeklyBreakdown plan={plan} onToggleWorkout={toggleWorkout} />
  }

  if (showPlanForm) {
    return <PlanForm onSubmit={handleGeneratePlan} isSubmitting={false} error={null} />
  }

  return (
    <div className="flex flex-col items-center gap-4 rounded-xl bg-white p-6 text-center shadow-sm">
      <p className="text-sm text-slate-600">You don't have a workout plan yet.</p>
      <Button onClick={() => setShowPlanForm(true)}>Create a plan</Button>
    </div>
  )
}
