import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActivityList } from './ActivityList'
import type { Activity } from '@workout-app/core'

const makeActivity = (overrides: Partial<Activity>): Activity => ({
  id: 'a1',
  date: '2026-09-04',
  distanceKm: 5,
  durationSeconds: 1800,
  type: 'run',
  ...overrides,
})

describe('ActivityList', () => {
  it('shows an empty state when there are no activities', () => {
    render(<ActivityList activities={[]} onDeleteActivity={jest.fn()} />)

    expect(screen.getByText('No activities logged yet.')).toBeInTheDocument()
  })

  it('renders one item per activity', () => {
    render(
      <ActivityList
        activities={[
          makeActivity({ id: 'a1', type: 'run' }),
          makeActivity({ id: 'a2', type: 'bike' }),
        ]}
        onDeleteActivity={jest.fn()}
      />,
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Running')).toBeInTheDocument()
    expect(screen.getByText('Cycling')).toBeInTheDocument()
  })

  it('reports which activity was chosen for deletion', async () => {
    const onDeleteActivity = jest.fn()
    const first = makeActivity({ id: 'a1', type: 'run' })
    const second = makeActivity({ id: 'a2', type: 'bike' })
    render(<ActivityList activities={[first, second]} onDeleteActivity={onDeleteActivity} />)

    await userEvent.click(screen.getAllByRole('button', { name: 'Activity options' })[1])
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))

    expect(onDeleteActivity).toHaveBeenCalledWith(second)
  })
})
