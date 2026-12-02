import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WorkoutPlanView } from './WorkoutPlanView'
import { PlanProvider } from '../../context/PlanContext'
import { clearPlan, savePlan } from '../../utils/storage'
import type { WorkoutPlan } from '@workout-app/core'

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

  describe('importing a plan from CSV', () => {
    const importPlan = async (text: string) => {
      await userEvent.click(screen.getByRole('button', { name: 'Import CSV' }))
      await userEvent.upload(
        screen.getByLabelText('CSV file'),
        new File([text], 'plan.csv', { type: 'text/csv' }),
      )
      await userEvent.click(await screen.findByRole('button', { name: 'Import plan' }))
    }

    it('offers "Import CSV" next to "Create a plan" when there is no plan', () => {
      renderView()

      expect(screen.getByRole('button', { name: 'Import CSV' })).toBeInTheDocument()
    })

    it('does not offer it once a plan exists (use Start over to replace one)', () => {
      savePlan(samplePlan)
      renderView()

      expect(screen.queryByRole('button', { name: 'Import CSV' })).not.toBeInTheDocument()
    })

    it('opens the import in a modal', async () => {
      renderView()

      await userEvent.click(screen.getByRole('button', { name: 'Import CSV' }))

      expect(screen.getByLabelText('CSV file')).toBeInTheDocument()
    })

    it('closes the import without creating a plan', async () => {
      renderView()

      await userEvent.click(screen.getByRole('button', { name: 'Import CSV' }))
      await userEvent.click(screen.getByRole('button', { name: 'Close' }))

      expect(screen.queryByLabelText('CSV file')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Create a plan' })).toBeInTheDocument()
    })

    it('shows the imported plan by week, saves it, and closes the modal', async () => {
      renderView()

      await importPlan('21-Sep-2026\t💪 Fuerza\t5 km Z2\n28-Sep-2026\tDescanso\t6 km')

      expect(screen.getByText('Week 1')).toBeInTheDocument()
      expect(screen.getByText('Week 2')).toBeInTheDocument()
      expect(screen.getByText('Fuerza')).toBeInTheDocument()
      expect(screen.getByText('5 km Z2')).toBeInTheDocument()
      expect(screen.getByText('6 km')).toBeInTheDocument()
      expect(screen.queryByLabelText('CSV file')).not.toBeInTheDocument()

      const stored = JSON.parse(localStorage.getItem('workout-app:plan') ?? 'null')
      expect(stored.name).toBe('plan')
      expect(stored.workouts).toHaveLength(3)
    })

    it('lets imported workouts be checked off', async () => {
      renderView()

      await importPlan('21-Sep-2026\t5 km Z2')
      await userEvent.click(screen.getByRole('checkbox', { name: '5 km Z2' }))

      expect(screen.getByRole('checkbox', { name: '5 km Z2' })).toBeChecked()
    })
  })
})
