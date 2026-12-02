import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AppContent } from './AppContent'
import { PlanProvider } from '../context/PlanContext'
import { clearPlan, savePlan } from '../utils/storage'
import type { WorkoutPlan } from '@workout-app/core'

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
    expect(screen.getByRole('button', { name: 'Workouts' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Races' })).toBeInTheDocument()
  })

  it('shows the weekly stats card on Dashboard when there is no plan', () => {
    renderAppContent()

    expect(screen.getByText('All activities', { exact: false })).toBeInTheDocument()
    expect(screen.queryByText('Overall progress')).not.toBeInTheDocument()
  })

  it('lets Races be reached without ever creating a plan', async () => {
    renderAppContent()

    await userEvent.click(screen.getByRole('button', { name: 'Races' }))

    expect(screen.getByRole('heading', { name: 'Races' })).toBeInTheDocument()
  })

  it('shows a "Create a plan" button on the Workouts tab when there is no plan', async () => {
    renderAppContent()

    await userEvent.click(screen.getByRole('button', { name: 'Workouts' }))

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

  it('only shows "Start over" on the Workouts tab once a plan exists', async () => {
    savePlan(samplePlan)
    renderAppContent()

    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Workouts' }))
    expect(screen.getByRole('button', { name: 'Start over' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Races' }))
    expect(screen.queryByRole('button', { name: 'Start over' })).not.toBeInTheDocument()
  })

  it('returns to the "Create a plan" state after "Start over"', async () => {
    savePlan(samplePlan)
    renderAppContent()

    await userEvent.click(screen.getByRole('button', { name: 'Workouts' }))
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))

    expect(screen.getByRole('button', { name: 'Create a plan' })).toBeInTheDocument()
  })

  it('does not reopen the import modal after importing a plan and then starting over', async () => {
    renderAppContent()

    await userEvent.click(screen.getByRole('button', { name: 'Workouts' }))
    await userEvent.click(screen.getByRole('button', { name: 'Import CSV' }))
    await userEvent.upload(
      screen.getByLabelText('CSV file'),
      new File(['21-Sep-2026\t5 km'], 'plan.csv', { type: 'text/csv' }),
    )
    await userEvent.click(await screen.findByRole('button', { name: 'Import plan' }))
    await userEvent.click(screen.getByRole('button', { name: 'Start over' }))

    expect(screen.getByRole('button', { name: 'Create a plan' })).toBeInTheDocument()
    expect(screen.queryByLabelText('CSV file')).not.toBeInTheDocument()
  })
})
