import { useEffect, useState } from 'react'
import { ActivityForm } from './ActivityForm'
import { ActivityList } from './ActivityList'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import { loadActivities, saveActivities } from '../../utils/storage'
import type { Activity, ActivityInput } from '../../types/activity'

// Temporary — good enough for mock/local data. Replace with real
// server-issued IDs once the mock data layer goes away.
const generateActivityId = (): string =>
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`

export const ActivitiesView = () => {
  const [activities, setActivities] = useState<Activity[]>(() => loadActivities())
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    saveActivities(activities)
  }, [activities])

  const handleAddActivity = (input: ActivityInput) => {
    const activity: Activity = { id: generateActivityId(), ...input }
    setActivities((current) => [...current, activity])
    setShowForm(false)
  }

  const sortedActivities = [...activities].sort((a, b) => b.date.localeCompare(a.date))

  return (
    <div className="flex flex-col gap-6">
      {!showForm && <Button onClick={() => setShowForm(true)}>Log activity</Button>}

      {showForm && (
        <Modal onClose={() => setShowForm(false)}>
          <ActivityForm onSubmit={handleAddActivity} />
        </Modal>
      )}

      <ActivityList activities={sortedActivities} />
    </div>
  )
}
