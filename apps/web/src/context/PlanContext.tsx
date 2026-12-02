import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { WorkoutPlan } from '@workout-app/core'
import { loadPlan, savePlan, clearPlan } from '../utils/storage'

interface PlanContextValue {
  plan: WorkoutPlan | null
  setPlan: (plan: WorkoutPlan) => void
  toggleWorkout: (workoutId: string) => void
  resetPlan: () => void
}

const PlanContext = createContext<PlanContextValue | null>(null)

export const PlanProvider = ({ children }: { children: ReactNode }) => {
  const [plan, setPlanState] = useState<WorkoutPlan | null>(() => loadPlan())

  useEffect(() => {
    if (plan) {
      savePlan(plan)
    }
  }, [plan])

  const setPlan = (nextPlan: WorkoutPlan) => setPlanState(nextPlan)

  const toggleWorkout = (workoutId: string) => {
    setPlanState((current) => {
      if (!current) {
        return current
      }

      return {
        ...current,
        workouts: current.workouts.map((w) =>
          w.id === workoutId ? { ...w, completed: !w.completed } : w,
        ),
      }
    })
  }

  const resetPlan = () => {
    clearPlan()
    setPlanState(null)
  }

  return (
    <PlanContext.Provider value={{ plan, setPlan, toggleWorkout, resetPlan }}>
      {children}
    </PlanContext.Provider>
  )
}

export const usePlan = (): PlanContextValue => {
  const context = useContext(PlanContext)

  if (!context) {
    throw new Error('usePlan must be used within a PlanProvider')
  }

  return context
}
