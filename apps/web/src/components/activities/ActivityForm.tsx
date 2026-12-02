import { useState, type FormEvent } from 'react'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { DurationInput, type DurationParts } from '../ui/DurationInput'
import { Select } from '../ui/Select'
import {
  ACTIVITY_TYPES,
  hmsToSeconds,
  toLocalIsoDate,
  type ActivityInput,
  type ActivityType,
} from '@workout-app/core'

interface ActivityFormProps {
  onSubmit: (input: ActivityInput) => void
}

// Local calendar date — toISOString() is UTC and gives yesterday just after midnight in e.g. Spain.
const todayIsoDate = (): string => toLocalIsoDate(new Date())

const EMPTY_DURATION: DurationParts = { hours: '', minutes: '', seconds: '' }

// A blank box counts as 0, so "0 h, 42 min, (blank) sec" is valid.
const toNumber = (digits: string): number => (digits === '' ? 0 : Number(digits))

const toTotalSeconds = ({ hours, minutes, seconds }: DurationParts): number =>
  hmsToSeconds(toNumber(hours), toNumber(minutes), toNumber(seconds))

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
  const [duration, setDuration] = useState<DurationParts>(EMPTY_DURATION)
  const [type, setType] = useState<ActivityType>('run')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    const durationSeconds = toTotalSeconds(duration)

    if (!date || distanceKm.trim() === '' || durationSeconds === 0) {
      return
    }

    onSubmit({
      date,
      distanceKm: Number(distanceKm),
      durationSeconds,
      type,
    })

    setDate(todayIsoDate())
    setDistanceKm('')
    setDuration(EMPTY_DURATION)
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

      <Input
        id="activity-distance"
        label="Distance (km)"
        type="text"
        inputMode="decimal"
        placeholder="5.0"
        value={distanceKm}
        onChange={(e) => setDistanceKm(toDecimalDigits(e.target.value))}
      />

      <DurationInput label="Duration" value={duration} onChange={setDuration} />

      <Select
        id="activity-type"
        label="Type"
        value={type}
        onChange={(value) => setType(value as ActivityType)}
        options={ACTIVITY_TYPES}
      />

      <Button type="submit">Log activity</Button>
    </form>
  )
}
