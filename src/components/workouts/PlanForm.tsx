import { useState, type FormEvent } from 'react'
import type { Intensity, PlanFormInput } from '../../types/workout'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'

interface PlanFormProps {
  onSubmit: (input: PlanFormInput) => void
  isSubmitting: boolean
  error?: string | null
}

const INTENSITY_OPTIONS: { value: Intensity; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'moderate', label: 'Moderate' },
  { value: 'high', label: 'High' },
]

// type="number" inputs keep showing leading zeros the user typed (e.g. "08")
// even after state updates to 8 — a native browser quirk, not fixable via
// React re-renders. Plain text + numeric input mode avoids it entirely.
const toDigitsOnly = (value: string): string => value.replace(/\D/g, '')

export const PlanForm = ({ onSubmit, isSubmitting, error }: PlanFormProps) => {
  const [weeks, setWeeks] = useState(12)
  const [goal, setGoal] = useState('')
  const [intensity, setIntensity] = useState<Intensity>('moderate')
  const [workoutsPerWeek, setWorkoutsPerWeek] = useState(4)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()

    if (!goal.trim()) {
      return
    }

    onSubmit({ weeks, goal: goal.trim(), intensity, workoutsPerWeek })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-xl bg-white p-6 shadow-sm">
      <Input
        id="goal"
        label="Goal"
        value={goal}
        onChange={(e) => setGoal(e.target.value)}
        placeholder="e.g. build endurance"
        required
      />

      <div className="grid grid-cols-2 gap-4">
        <Input
          id="weeks"
          label="Duration (weeks)"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={weeks}
          onChange={(e) => {
            const digits = toDigitsOnly(e.target.value)
            setWeeks(digits === '' ? 0 : Number(digits))
          }}
        />

        <Input
          id="workoutsPerWeek"
          label="Workouts / week"
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          value={workoutsPerWeek}
          onChange={(e) => {
            const digits = toDigitsOnly(e.target.value)
            setWorkoutsPerWeek(digits === '' ? 0 : Number(digits))
          }}
        />
      </div>

      <Select
        id="intensity"
        label="Intensity"
        value={intensity}
        onChange={(e) => setIntensity(e.target.value as Intensity)}
        options={INTENSITY_OPTIONS}
      />

      {error && <p className="text-sm text-red-600">{error}</p>}

      <Button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Generating plan…' : 'Generate plan'}
      </Button>
    </form>
  )
}
