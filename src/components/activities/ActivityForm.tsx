import { useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'
import { ACTIVITY_TYPES, type ActivityInput, type ActivityType } from '../../types/activity'

interface ActivityFormProps {
  onSubmit: (input: ActivityInput) => void
}

const todayIsoDate = (): string => new Date().toISOString().slice(0, 10)

const toDigitsOnly = (value: string): string => value.replace(/\D/g, '')

const toDecimalDigits = (value: string): string => {
  const cleaned = value.replace(/[^\d.]/g, '')
  const firstDot = cleaned.indexOf('.')

  if (firstDot === -1) {
    return cleaned
  }

  return cleaned.slice(0, firstDot + 1) + cleaned.slice(firstDot + 1).replace(/\./g, '')
}

export const ActivityForm = ({ onSubmit }: ActivityFormProps) => {
  const [date, setDate] = useState(todayIsoDate())
  const [distanceKm, setDistanceKm] = useState('')
  const [durationMinutes, setDurationMinutes] = useState('')
  const [type, setType] = useState<ActivityType>('run')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    if (!date || distanceKm.trim() === '' || durationMinutes.trim() === '') {
      return
    }

    onSubmit({
      date,
      distanceKm: Number(distanceKm),
      durationMinutes: Number(durationMinutes),
      type,
    })

    setDate(todayIsoDate())
    setDistanceKm('')
    setDurationMinutes('')
    setType('run')
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm">
      <Input
        id="activity-date"
        label="Date"
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          id="activity-distance"
          label="Distance (km)"
          type="text"
          inputMode="decimal"
          placeholder="5.0"
          value={distanceKm}
          onChange={(e) => setDistanceKm(toDecimalDigits(e.target.value))}
        />

        <Input
          id="activity-duration"
          label="Duration (minutes)"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          placeholder="30"
          value={durationMinutes}
          onChange={(e) => setDurationMinutes(toDigitsOnly(e.target.value))}
        />
      </div>

      <Select
        id="activity-type"
        label="Type"
        value={type}
        onChange={(e) => setType(e.target.value as ActivityType)}
        options={ACTIVITY_TYPES}
      />

      <Button type="submit">Log activity</Button>
    </form>
  )
}
