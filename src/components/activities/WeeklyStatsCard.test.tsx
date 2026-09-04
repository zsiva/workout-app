import { render, screen } from '@testing-library/react'
import { WeeklyStatsCard } from './WeeklyStatsCard'
import { saveActivities } from '../../utils/storage'
import { toLocalIsoDate } from '../../utils/dateUtils'
import type { Activity } from '../../types/activity'

const isoDaysAgo = (daysAgo: number): string => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return toLocalIsoDate(date)
}

const makeActivity = (date: string, distanceKm: number, durationMinutes: number): Activity => ({
  id: date,
  date,
  distanceKm,
  durationMinutes,
  type: 'run',
})

describe('WeeklyStatsCard', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('shows 0 km and 00:00 when no activities are logged', () => {
    render(<WeeklyStatsCard />)

    expect(screen.getByText('All activities ·', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('00:00')).toBeInTheDocument()
  })

  it('sums the last 7 days’ logged distance and time', () => {
    saveActivities([makeActivity(isoDaysAgo(0), 5, 30), makeActivity(isoDaysAgo(6), 3, 45)])

    render(<WeeklyStatsCard />)

    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('01:15')).toBeInTheDocument()
  })

  it('ignores activities from more than 7 days ago', () => {
    saveActivities([makeActivity(isoDaysAgo(10), 100, 600)])

    render(<WeeklyStatsCard />)

    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('00:00')).toBeInTheDocument()
  })
})
