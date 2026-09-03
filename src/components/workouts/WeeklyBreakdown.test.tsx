import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WeeklyBreakdown } from './WeeklyBreakdown'
import type { Workout, WorkoutPlan } from '../../types/workout'

const makeWorkout = (week: number, day: number): Workout => ({
  id: `${week}-${day}`,
  week,
  day,
  name: `Week ${week} workout`,
  duration: 30,
  intensity: 'moderate',
  completed: false,
})

const makePlan = (weekCount: number): WorkoutPlan => ({
  id: 'plan-1',
  name: 'Test plan',
  duration: weekCount,
  goal: 'test',
  intensity: 'moderate',
  createdAt: '2026-01-01T00:00:00.000Z',
  workouts: Array.from({ length: weekCount }, (_, i) => makeWorkout(i + 1, 1)),
})

describe('WeeklyBreakdown', () => {
  it('only shows the first 2 weeks by default', () => {
    render(<WeeklyBreakdown plan={makePlan(5)} onToggleWorkout={jest.fn()} />)

    expect(screen.getByText('Week 1')).toBeInTheDocument()
    expect(screen.getByText('Week 2')).toBeInTheDocument()
    expect(screen.queryByText('Week 3')).not.toBeInTheDocument()
  })

  it('reveals the remaining weeks after clicking the load-more button', async () => {
    render(<WeeklyBreakdown plan={makePlan(5)} onToggleWorkout={jest.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Show 3 more weeks' }))

    expect(screen.getByText('Week 3')).toBeInTheDocument()
    expect(screen.getByText('Week 4')).toBeInTheDocument()
    expect(screen.getByText('Week 5')).toBeInTheDocument()
  })

  it('hides the load-more button once every week is visible', async () => {
    render(<WeeklyBreakdown plan={makePlan(5)} onToggleWorkout={jest.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Show 3 more weeks' }))

    expect(screen.queryByRole('button', { name: /more week/ })).not.toBeInTheDocument()
  })

  it('does not show the load-more button when there are 2 or fewer weeks', () => {
    render(<WeeklyBreakdown plan={makePlan(2)} onToggleWorkout={jest.fn()} />)

    expect(screen.queryByRole('button', { name: /more week/ })).not.toBeInTheDocument()
  })

  it('uses singular wording when exactly one week remains', () => {
    render(<WeeklyBreakdown plan={makePlan(3)} onToggleWorkout={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Show 1 more week' })).toBeInTheDocument()
  })
})
