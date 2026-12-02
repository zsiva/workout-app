import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActivitiesView } from './ActivitiesView'

const openForm = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))
}

const logActivity = async (distanceKm: string, durationMinutes: string) => {
  await openForm()
  await userEvent.type(screen.getByLabelText('Distance (km)'), distanceKm)
  await userEvent.type(screen.getByLabelText('Minutes'), durationMinutes)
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
    expect(screen.getByText('00:45:00')).toBeInTheDocument()
    expect(screen.queryByText('No activities logged yet.')).not.toBeInTheDocument()
    expect(screen.queryByLabelText('Distance (km)')).not.toBeInTheDocument()
  })

  it('persists logged activities to localStorage', async () => {
    render(<ActivitiesView />)

    await logActivity('10', '45')

    const stored = JSON.parse(localStorage.getItem('workout-app:activities') ?? '[]')
    expect(stored).toHaveLength(1)
    expect(stored[0]).toMatchObject({ distanceKm: 10, durationSeconds: 2700, type: 'run' })
  })

  it('shows the most recently dated activity first', async () => {
    render(<ActivitiesView />)

    await openForm()
    const dateField = screen.getByLabelText('Date')
    await userEvent.clear(dateField)
    await userEvent.type(dateField, '2026-01-01')
    await userEvent.type(screen.getByLabelText('Distance (km)'), '3')
    await userEvent.type(screen.getByLabelText('Minutes'), '20')
    await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))

    await openForm()
    const dateField2 = screen.getByLabelText('Date')
    await userEvent.clear(dateField2)
    await userEvent.type(dateField2, '2026-06-01')
    await userEvent.type(screen.getByLabelText('Distance (km)'), '7')
    await userEvent.type(screen.getByLabelText('Minutes'), '40')
    await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('01-06-26')
    expect(items[1]).toHaveTextContent('01-01-26')
  })

  it('opens the import modal from the "Import CSV" button', async () => {
    render(<ActivitiesView />)

    await userEvent.click(screen.getByRole('button', { name: 'Import CSV' }))

    expect(screen.getByLabelText('CSV file')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Log activity' })).not.toBeInTheDocument()
  })

  it('adds imported activities to the list, persists them, and closes the modal', async () => {
    render(<ActivitiesView />)

    await userEvent.click(screen.getByRole('button', { name: 'Import CSV' }))
    await userEvent.upload(
      screen.getByLabelText('CSV file'),
      new File(['2026-11-22,6.05,0:42:12\n2026-11-27,5.5,0:36:35'], 'a.csv', { type: 'text/csv' }),
    )
    await userEvent.click(await screen.findByRole('button', { name: 'Import 2 activities' }))

    expect(screen.queryByLabelText('CSV file')).not.toBeInTheDocument()
    expect(screen.getByText('6.05 km')).toBeInTheDocument()
    expect(screen.getByText('5.5 km')).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')[0]).toHaveTextContent('27-11-26')

    const stored = JSON.parse(localStorage.getItem('workout-app:activities') ?? '[]')
    expect(stored).toHaveLength(2)
    expect(stored[0].id).toEqual(expect.any(String))
  })

  it('does not re-import activities that are already logged', async () => {
    render(<ActivitiesView />)

    const importFile = async () => {
      await userEvent.click(screen.getByRole('button', { name: 'Import CSV' }))
      await userEvent.upload(
        screen.getByLabelText('CSV file'),
        new File(['2026-11-22,6,0:42:12'], 'a.csv', { type: 'text/csv' }),
      )
    }

    await importFile()
    await userEvent.click(await screen.findByRole('button', { name: 'Import 1 activity' }))

    await importFile()
    expect(await screen.findByText('0 activities to import')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Import' })).toBeDisabled()
  })

  it('closes the modal without adding an activity when the close button is clicked', async () => {
    render(<ActivitiesView />)

    await openForm()
    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(screen.queryByLabelText('Distance (km)')).not.toBeInTheDocument()
    expect(screen.getByText('No activities logged yet.')).toBeInTheDocument()
  })

  describe('deleting an activity', () => {
    const seed = () =>
      localStorage.setItem(
        'workout-app:activities',
        JSON.stringify([
          { id: 'a1', date: '2026-11-27', distanceKm: 5.5, durationSeconds: 2195, type: 'bike' },
          { id: 'a2', date: '2026-11-22', distanceKm: 6, durationSeconds: 2520, type: 'run' },
        ]),
      )

    const chooseDelete = async (index: number) => {
      await userEvent.click(screen.getAllByRole('button', { name: 'Activity options' })[index])
      await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))
    }

    it('asks for confirmation before deleting, naming the activity', async () => {
      seed()
      render(<ActivitiesView />)

      await chooseDelete(0)

      expect(screen.getByText('Delete this activity?')).toBeInTheDocument()
      expect(screen.getByText('Cycling · 27-11-26 · 5.5 km')).toBeInTheDocument()
      expect(screen.getAllByRole('listitem')).toHaveLength(2)
    })

    it('removes only the chosen activity once confirmed, and persists that', async () => {
      seed()
      render(<ActivitiesView />)

      await chooseDelete(0)
      await userEvent.click(screen.getByRole('button', { name: 'Delete' }))

      expect(screen.getAllByRole('listitem')).toHaveLength(1)
      expect(screen.getByText('Running')).toBeInTheDocument()
      expect(screen.queryByText('Cycling')).not.toBeInTheDocument()
      expect(screen.queryByText('Delete this activity?')).not.toBeInTheDocument()

      const stored = JSON.parse(localStorage.getItem('workout-app:activities') ?? '[]')
      expect(stored.map((a: { id: string }) => a.id)).toEqual(['a2'])
    })

    it('keeps the activity when the confirmation is cancelled', async () => {
      seed()
      render(<ActivitiesView />)

      await chooseDelete(0)
      await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

      expect(screen.getAllByRole('listitem')).toHaveLength(2)
      expect(screen.queryByText('Delete this activity?')).not.toBeInTheDocument()
      expect(JSON.parse(localStorage.getItem('workout-app:activities') ?? '[]')).toHaveLength(2)
    })

    it('shows the empty state after deleting the last activity', async () => {
      localStorage.setItem(
        'workout-app:activities',
        JSON.stringify([
          { id: 'a1', date: '2026-11-27', distanceKm: 5, durationSeconds: 1800, type: 'run' },
        ]),
      )
      render(<ActivitiesView />)

      await chooseDelete(0)
      await userEvent.click(screen.getByRole('button', { name: 'Delete' }))

      expect(screen.getByText('No activities logged yet.')).toBeInTheDocument()
      expect(JSON.parse(localStorage.getItem('workout-app:activities') ?? 'null')).toEqual([])
    })
  })
})
