import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActivityItem } from './ActivityItem'
import type { Activity } from '@workout-app/core'

describe('ActivityItem', () => {
  it('renders the type label, date, distance, and duration', () => {
    const activity: Activity = {
      id: 'a1',
      date: '2026-09-04',
      distanceKm: 5.5,
      durationSeconds: 1800,
      type: 'run',
    }

    render(<ActivityItem activity={activity} onDelete={jest.fn()} />)

    expect(screen.getByText('Running')).toBeInTheDocument()
    expect(screen.getByText('04-09-26')).toBeInTheDocument()
    expect(screen.getByText('5.5 km')).toBeInTheDocument()
    expect(screen.getByText('00:30:00')).toBeInTheDocument()
  })

  it('labels the three stats: distance, time and pace', () => {
    const activity: Activity = {
      id: 'a1',
      date: '2026-09-04',
      distanceKm: 10.42,
      durationSeconds: 3554,
      type: 'run',
    }

    render(<ActivityItem activity={activity} onDelete={jest.fn()} />)

    expect(screen.getByText('Distance:').nextElementSibling).toHaveTextContent('10.42 km')
    expect(screen.getByText('Time:').nextElementSibling).toHaveTextContent('00:59:14')
    expect(screen.getByText('Pace:').nextElementSibling).toHaveTextContent('5:41 /km')
  })

  it('shows the average pace per km', () => {
    const activity: Activity = {
      id: 'a1',
      date: '2026-09-04',
      distanceKm: 6.05,
      durationSeconds: 2532,
      type: 'run',
    }

    render(<ActivityItem activity={activity} onDelete={jest.fn()} />)

    expect(screen.getByText('00:42:12')).toBeInTheDocument()
    expect(screen.getByText('6:59 /km')).toBeInTheDocument()
  })

  it('omits the pace when the distance is zero', () => {
    const activity: Activity = {
      id: 'a1',
      date: '2026-09-04',
      distanceKm: 0,
      durationSeconds: 1800,
      type: 'run',
    }

    render(<ActivityItem activity={activity} onDelete={jest.fn()} />)

    expect(screen.queryByText(/\/km/)).not.toBeInTheDocument()
    expect(screen.getByText('Pace:').nextElementSibling).toHaveTextContent('—')
  })

  it('has an options menu whose Delete item calls onDelete', async () => {
    const onDelete = jest.fn()
    const activity: Activity = {
      id: 'a1',
      date: '2026-09-04',
      distanceKm: 5,
      durationSeconds: 1800,
      type: 'run',
    }
    render(<ActivityItem activity={activity} onDelete={onDelete} />)

    await userEvent.click(screen.getByRole('button', { name: 'Activity options' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))

    expect(onDelete).toHaveBeenCalledTimes(1)
  })
})
