import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActivitiesView } from './ActivitiesView'

const openForm = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))
}

const logActivity = async (distanceKm: string, durationMinutes: string) => {
  await openForm()
  await userEvent.type(screen.getByLabelText('Distance (km)'), distanceKm)
  await userEvent.type(screen.getByLabelText('Duration (minutes)'), durationMinutes)
  await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))
}

describe('ActivitiesView', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows only the "Log activity" button initially, no form', () => {
    render(<ActivitiesView />)

    expect(screen.getByRole('button', { name: 'Log activity' })).toBeInTheDocument()
    expect(screen.queryByLabelText('Distance (km)')).not.toBeInTheDocument()
  })

  it('shows the empty state before any activity is logged', () => {
    render(<ActivitiesView />)

    expect(screen.getByText('No activities logged yet.')).toBeInTheDocument()
  })

  it('opens the form in a modal when the button is clicked', async () => {
    render(<ActivitiesView />)

    await openForm()

    expect(screen.getByLabelText('Distance (km)')).toBeInTheDocument()
  })

  it('adds a logged activity to the list and closes the modal', async () => {
    render(<ActivitiesView />)

    await logActivity('10', '45')

    expect(screen.getByText('10 km')).toBeInTheDocument()
    expect(screen.getByText('00:45')).toBeInTheDocument()
    expect(screen.queryByText('No activities logged yet.')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Distance (km)')).not.toBeInTheDocument()
  })

  it('persists logged activities to localStorage', async () => {
    render(<ActivitiesView />)

    await logActivity('10', '45')

    const stored = JSON.parse(localStorage.getItem('workout-app:activities') ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ distanceKm: 10, durationMinutes: 45, type: 'run' })
  })

  it('shows the most recently dated activity first', async () => {
    render(<ActivitiesView />)

    await openForm()
    const dateField = screen.getByLabelText('Date')
    await userEvent.clear(dateField)
    await userEvent.type(dateField, '2026-01-01')
    await userEvent.type(screen.getByLabelText('Distance (km)'), '3')
    await userEvent.type(screen.getByLabelText('Duration (minutes)'), '20')
    await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))

    await openForm()
    const dateField2 = screen.getByLabelText('Date')
    await userEvent.clear(dateField2)
    await userEvent.type(dateField2, '2026-06-01')
    await userEvent.type(screen.getByLabelText('Distance (km)'), '7')
    await userEvent.type(screen.getByLabelText('Duration (minutes)'), '40')
    await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('01-06-26')
    expect(items[1]).toHaveTextContent('01-01-26')
  })

  it('closes the modal without adding an activity when the close button is clicked', async () => {
    render(<ActivitiesView />)

    await openForm()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByLabelText('Distance (km)')).not.toBeInTheDocument()
    expect(screen.getByText('No activities logged yet.')).toBeInTheDocument()
  })
})
