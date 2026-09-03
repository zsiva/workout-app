import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppContent } from './AppContent'
import { PlanProvider } from '../context/PlanContext'
import { clearPlan, savePlan } from '../utils/storage'
import type { WorkoutPlan } from '../types/workout'

const samplePlan: WorkoutPlan = {
  id: 'plan-1',
  name: 'Test plan',
  duration: 1,
  goal: 'test',
  intensity: 'moderate',
  createdAt: '2026-01-01T00:00:00.000Z',
  workouts: [
    { id: 'w1', week: 1, day: 1, name: 'Run', duration: 30, intensity: 'low', completed: true },
  ],
}

const renderAppContent = () =>
  render(
    <PlanProvider>
      <AppContent />
    </PlanProvider>,
  )

describe('AppContent', () => {
  beforeEach(() => {
    clearPlan()
  })

  it('shows the bottom nav even before a plan exists', () => {
    renderAppContent()

    expect(screen.getByRole('button', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Workout Plan' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Races' })).toBeInTheDocument()
  })

  it('shows an empty state on Dashboard when there is no plan', () => {
    renderAppContent()

    expect(
      screen.getByText('Create a workout plan to see your progress.'),
    ).toBeInTheDocument()
  })

  it('lets Races be reached without ever creating a plan', async () => {
    renderAppContent()

    await userEvent.click(screen.getByRole('button', { name: 'Races' }))

    expect(screen.getByRole('heading', { name: 'Races' })).toBeInTheDocument()
  })

  it('shows a "Create a plan" button on the Workout Plan tab when there is no plan', async () => {
    renderAppContent()

    await userEvent.click(screen.getByRole('button', { name: 'Workout Plan' }))

    expect(screen.getByRole('button', { name: 'Create a plan' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument()
  })

  it('updates the heading to match the active tab', async () => {
    savePlan(samplePlan)
    renderAppContent()

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Races' }))

    expect(screen.getByRole('heading', { name: 'Races' })).toBeInTheDocument()
  })

  it('shows the progress dashboard once a plan exists', () => {
    savePlan(samplePlan)
    renderAppContent()

    expect(screen.getByText('Overall progress')).toBeInTheDocument()
  })

  it('only shows "Start over" on the Workout Plan tab once a plan exists', async () => {
    savePlan(samplePlan)
    renderAppContent()

    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Workout Plan' }))
    expect(screen.getByRole('button', { name: 'Start over' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Races' }))
    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument()
  })

  it('returns to the "Create a plan" state after "Start over"', async () => {
    savePlan(samplePlan)
    renderAppContent()

    await userEvent.click(screen.getByRole('button', { name: 'Workout Plan' }))
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))

    expect(screen.getByRole('button', { name: 'Create a plan' })).toBeInTheDocument()
  })
})
