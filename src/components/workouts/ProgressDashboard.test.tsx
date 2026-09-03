import { render, screen } from '@testing-library/react'
import { ProgressDashboard } from './ProgressDashboard'
import type { Workout, WorkoutPlan } from '../../types/workout'

const makeWorkout = (overrides: Partial<Workout>): Workout => ({
  id: `${overrides.week}-${overrides.day}`,
  week: 1,
  day: 1,
  name: 'Run',
  duration: 30,
  intensity: 'moderate',
  completed: false,
  ...overrides,
})

const makePlan = (workouts: Workout[]): WorkoutPlan => ({
  id: 'plan-1',
  name: 'Test plan',
  duration: 1,
  goal: 'test',
  intensity: 'moderate',
  createdAt: '2026-01-01T00:00:00.000Z',
  workouts,
})

describe('ProgressDashboard', () => {
  it('shows the overall completion percent, streak, and completed count', () => {
    const plan = makePlan([
      makeWorkout({ day: 1, completed: true }),
      makeWorkout({ day: 2, completed: false }),
    ])

    render(<ProgressDashboard plan={plan} />)

    expect(screen.getByText('Overall progress')).toBeInTheDocument()
    expect(screen.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '50')
    expect(screen.getByText('1')).toBeInTheDocument()
    expect(screen.getByText('workout streak')).toBeInTheDocument()
    expect(screen.getByText('/ 2 completed')).toBeInTheDocument()
  })

  it('does not render a per-week breakdown', () => {
    const plan = makePlan([
      makeWorkout({ week: 1, day: 1, completed: true }),
      makeWorkout({ week: 2, day: 1, completed: false }),
    ])

    render(<ProgressDashboard plan={plan} />)

    expect(screen.queryByText('Week 1')).not.toBeInTheDocument()
    expect(screen.queryByText('Week 2')).not.toBeInTheDocument()
  })
})
