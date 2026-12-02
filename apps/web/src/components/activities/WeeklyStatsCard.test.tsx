import { render, screen } from '@testing-library/react'
import { WeeklyStatsCard } from './WeeklyStatsCard'
import { toLocalIsoDate, type Activity } from '@workout-app/core'

const isoDaysAgo = (daysAgo: number): string => {
  const date = new Date()
  date.setDate(date.getDate() - daysAgo)
  return toLocalIsoDate(date)
}

const makeActivity = (date: string, distanceKm: number, durationSeconds: number): Activity => ({
  id: date,
  date,
  distanceKm,
  durationSeconds,
  type: 'run',
})

describe('WeeklyStatsCard', () => {
  it('shows 0 km and 00:00:00 when no activities are logged', () => {
    render(<WeeklyStatsCard activities={[]} />)

    expect(screen.getByText('All activities ·', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('00:00:00')).toBeInTheDocument()
  })

  it('sums the last 7 days’ logged distance and time', () => {
    render(
      <WeeklyStatsCard
        activities={[makeActivity(isoDaysAgo(0), 5, 1800), makeActivity(isoDaysAgo(6), 3, 2700)]}
      />,
    )

    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('01:15:00')).toBeInTheDocument()
  })

  it('ignores activities from more than 7 days ago', () => {
    render(<WeeklyStatsCard activities={[makeActivity(isoDaysAgo(10), 100, 36000)]} />)

    expect(screen.getByText('0')).toBeInTheDocument()
    expect(screen.getByText('00:00:00')).toBeInTheDocument()
  })
})
