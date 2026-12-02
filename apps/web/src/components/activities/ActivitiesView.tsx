import { useEffect, useState } from 'react'
import { ActivityForm } from './ActivityForm'
import { ActivityImport } from './ActivityImport'
import { ConfirmDeleteActivity } from './ConfirmDeleteActivity'
import { ActivityList } from './ActivityList'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { loadActivities, saveActivities } from '../../utils/storage'
import type { Activity, ActivityInput } from '@workout-app/core'

// Temporary — good enough for mock/local data. Replace with real
// server-issued IDs once the mock data layer goes away.
const generateActivityId = (): string =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`

const withId = (input: ActivityInput): Activity => ({ id: generateActivityId(), ...input })

export const ActivitiesView = () => {
  const [activities, setActivities] = useState<Activity[]>(() => loadActivities())
  const [showForm, setShowForm] = useState(false)
  const [showImport, setShowImport] = useState(false)
  const [activityToDelete, setActivityToDelete] = useState<Activity | null>(null)

  useEffect(() => {
    saveActivities(activities)
  }, [activities])

  const handleAddActivity = (input: ActivityInput) => {
    setActivities((current) => [...current, withId(input)])
    setShowForm(false)
  }

  const handleImportActivities = (inputs: ActivityInput[]) => {
    setActivities((current) => [...current, ...inputs.map(withId)])
    setShowImport(false)
  }

  const handleConfirmDelete = () => {
    if (!activityToDelete) {
      return
    }

    setActivities((current) => current.filter((activity) => activity.id !== activityToDelete.id))
    setActivityToDelete(null)
  }

  const sortedActivities = [...activities].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="flex flex-col gap-6">
      {!showForm && !showImport && (
        <div className="flex gap-3">
          <Button className="flex-1" onClick={() => setShowForm(true)}>
            Log activity
          </Button>
          <Button variant="secondary" onClick={() => setShowImport(true)}>
            Import CSV
          </Button>
        </div>
      )}

      {showForm && (
        <Modal onClose={() => setShowForm(false)}>
          <ActivityForm onSubmit={handleAddActivity} />
        </Modal>
      )}

      {showImport && (
        <Modal onClose={() => setShowImport(false)}>
          <ActivityImport existingActivities={activities} onImport={handleImportActivities} />
        </Modal>
      )}

      {activityToDelete && (
        <Modal onClose={() => setActivityToDelete(null)}>
          <ConfirmDeleteActivity
            activity={activityToDelete}
            onConfirm={handleConfirmDelete}
            onCancel={() => setActivityToDelete(null)}
          />
        </Modal>
      )}

      <ActivityList activities={sortedActivities} onDeleteActivity={setActivityToDelete} />
    </div>
  )
}
