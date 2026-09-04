import { render, screen } from '@testing-library/react'
import { ActivityList } from './ActivityList'
import type { Activity } from '../../types/activity'

const makeActivity = (overrides: Partial<Activity>): Activity => ({
  id: 'a1',
  date: '2026-09-04',
  distanceKm: 5,
  durationMinutes: 30,
  type: 'run',
  ...overrides,
})

describe('ActivityList', () => {
  it('shows an empty state when there are no activities', () => {
    render(<ActivityList activities={[]} />)

    expect(screen.getByText('No activities logged yet.')).toBeInTheDocument()
  })

  it('renders one item per activity', () => {
    render(
      <ActivityList
        activities={[
          makeActivity({ id: 'a1', type: 'run' }),
          makeActivity({ id: 'a2', type: 'bike' }),
        ]}
      />,
    )

    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByText('Running')).toBeInTheDocument()
    expect(screen.getByText('Cycling')).toBeInTheDocument()
  })
})
