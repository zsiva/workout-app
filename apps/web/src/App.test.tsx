import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { clearPlan, savePlan } from './utils/storage'
import type { WorkoutPlan } from '@workout-app/core'

const samplePlan: WorkoutPlan = {
  id: 'plan-1',
  name: 'Test plan',
  duration: 1,
  goal: 'test',
  intensity: 'moderate',
  createdAt: '2026-01-01T00:00:00.000Z',
  workouts: [],
}

describe('App', () => {
  beforeEach(() => {
    clearPlan()
  })

  it('shows the login screen and no tabs before logging in', () => {
    render(<App />)

    expect(screen.getByRole('button', { name: 'Log in' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Dashboard' })).not.toBeInTheDocument()
  })

  it('shows the authenticated app after logging in', async () => {
    savePlan(samplePlan)
    render(<App />)

    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Races' })).toBeInTheDocument()
  })
})
