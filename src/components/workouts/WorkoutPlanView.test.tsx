import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WorkoutPlanView } from './WorkoutPlanView'
import { PlanProvider } from '../../context/PlanContext'
import { clearPlan, savePlan } from '../../utils/storage'
import type { WorkoutPlan } from '../../types/workout'

const samplePlan: WorkoutPlan = {
  id: 'plan-1',
  name: 'Test plan',
  duration: 1,
  goal: 'test',
  intensity: 'moderate',
  createdAt: '2026-01-01T00:00:00.000Z',
  workouts: [
    { id: 'w1', week: 1, day: 1, name: 'Run', duration: 30, intensity: 'low', completed: false },
  ],
}

const renderView = () =>
  render(
    <PlanProvider>
      <WorkoutPlanView />
    </PlanProvider>,
  )

describe('WorkoutPlanView', () => {
  beforeEach(() => {
    clearPlan()
  })

  it('shows a "Create a plan" button when there is no plan', () => {
    renderView()

    expect(screen.getByText("You don't have a workout plan yet.")).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Create a plan' })).toBeInTheDocument()
  })

  it('reveals the plan form after clicking "Create a plan"', async () => {
    renderView()

    await userEvent.click(screen.getByRole('button', { name: 'Create a plan' }))

    expect(screen.getByRole('button', { name: 'Generate plan' })).toBeInTheDocument()
  })

  it('renders the weekly breakdown when a plan already exists', () => {
    savePlan(samplePlan)
    renderView()

    expect(screen.getByText('Week 1')).toBeInTheDocument()
    expect(screen.getByText('Run')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Create a plan' })).not.toBeInTheDocument()
  })
})
