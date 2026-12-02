import { useState } from 'react'
import { usePlan } from '../../context/PlanContext'
import { PlanImport } from './PlanImport'
import { WeeklyBreakdown } from './WeeklyBreakdown'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import type { WorkoutPlan } from '@workout-app/core'

export const WorkoutPlanView = () => {
  const { plan, setPlan, toggleWorkout } = usePlan()
  const [showImport, setShowImport] = useState(false)

  const handleImportPlan = (imported: WorkoutPlan) => {
    setPlan(imported)
    setShowImport(false)
  }

  if (plan) {
    return <WeeklyBreakdown plan={plan} onToggleWorkout={toggleWorkout} />
  }

  return (
    <>
      <div className="flex flex-col items-center gap-4 rounded-xl bg-white p-6 text-center shadow-sm">
        <p className="text-sm text-slate-600">You don't have a workout plan yet.</p>
        <Button onClick={() => setShowImport(true)}>Import CSV</Button>
      </div>

      {/* Outside the card above so the modal doesn't inherit its centred text. */}
      {showImport && (
        <Modal onClose={() => setShowImport(false)}>
          <PlanImport onImport={handleImportPlan} />
        </Modal>
      )}
    </>
  )
}
