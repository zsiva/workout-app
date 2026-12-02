import { render, screen } from '@testing-library/react'
import { PaceChartCard } from './PaceChartCard'
import type { Activity } from '@workout-app/core'

const run = (date: string, distanceKm: number, minutes: number, id = date): Activity => ({
  id,
  date,
  distanceKm,
  durationSeconds: minutes * 60,
  type: 'run',
})

describe('PaceChartCard', () => {
  it('shows the year in the title', () => {
    render(<PaceChartCard activities={[run('2026-03-10', 10, 60)]} year={2026} />)

    expect(screen.getByText('Running pace 2026')).toBeInTheDocument()
  })

  it('defaults to the current year', () => {
    render(<PaceChartCard activities={[]} />)

    expect(screen.getByText(`Running pace ${new Date().getFullYear()}`)).toBeInTheDocument()
  })

  it('shows an empty state when there are no runs this year', () => {
    render(<PaceChartCard activities={[run('2025-03-10', 10, 60)]} year={2026} />)

    expect(screen.getByText('No runs logged this year yet.')).toBeInTheDocument()
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })

  it('ignores activities that are not runs', () => {
    const bike: Activity = { ...run('2026-03-10', 30, 60), type: 'bike' }

    render(<PaceChartCard activities={[bike]} year={2026} />)

    expect(screen.getByText('No runs logged this year yet.')).toBeInTheDocument()
  })

  it('describes the chart for screen readers', () => {
    render(
      <PaceChartCard
        activities={[run('2026-03-10', 10, 60, 'a'), run('2026-05-20', 10, 58, 'b')]}
        year={2026}
      />,
    )

    expect(
      screen.getByRole('img', { name: 'Running pace in 2026: 2 runs from 10-03-26 to 20-05-26' }),
    ).toBeInTheDocument()
    expect(screen.getByText('min/km · 2 runs')).toBeInTheDocument()
  })

  it('labels the y-axis with round pace gridlines that cover the data', () => {
    // 6:00 and 6:12 per km
    render(
      <PaceChartCard
        activities={[run('2026-03-10', 10, 60, 'a'), run('2026-03-12', 10, 62, 'b')]}
        year={2026}
      />,
    )

    expect(screen.getByText('6:00')).toBeInTheDocument()
    expect(screen.getByText('6:30')).toBeInTheDocument()
  })

  it('draws a line for several runs and a single dot for one run', () => {
    const { container, rerender } = render(
      <PaceChartCard
        activities={[run('2026-03-10', 10, 60, 'a'), run('2026-03-12', 10, 62, 'b')]}
        year={2026}
      />,
    )

    expect(container.querySelector('polyline')).toBeInTheDocument()
    expect(container.querySelector('circle')).not.toBeInTheDocument()

    rerender(<PaceChartCard activities={[run('2026-03-10', 10, 60)]} year={2026} />)

    expect(container.querySelector('polyline')).not.toBeInTheDocument()
    expect(container.querySelector('circle')).toBeInTheDocument()
    expect(screen.getByText('min/km · 1 run')).toBeInTheDocument()
  })

  it('plots slower runs higher than faster ones', () => {
    const { container } = render(
      <PaceChartCard
        activities={[run('2026-03-10', 10, 50, 'fast'), run('2026-03-12', 10, 70, 'slow')]}
        year={2026}
      />,
    )

    const [fast, slow] = (container.querySelector('polyline')?.getAttribute('points') ?? '')
      .split(' ')
      .map((pair) => Number(pair.split(',')[1]))

    expect(slow).toBeLessThan(fast)
  })
})
