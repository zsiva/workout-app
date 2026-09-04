import { render, screen } from '@testing-library/react'
import { ActivityItem } from './ActivityItem'
import type { Activity } from '../../types/activity'

describe('ActivityItem', () => {
  it('renders the type label, date, distance, and duration', () => {
    const activity: Activity = {
      id: 'a1',
      date: '2026-09-04',
      distanceKm: 5.5,
      durationMinutes: 30,
      type: 'run',
    }

    render(<ActivityItem activity={activity} />)

    expect(screen.getByText('Running')).toBeInTheDocument()
    expect(screen.getByText('04-09-26')).toBeInTheDocument()
    expect(screen.getByText('5.5 km')).toBeInTheDocument()
    expect(screen.getByText('00:30')).toBeInTheDocument()
  })
})
