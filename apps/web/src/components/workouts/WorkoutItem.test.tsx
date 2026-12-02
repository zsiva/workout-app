import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WorkoutItem } from './WorkoutItem'
import type { Workout } from '@workout-app/core'

const workout: Workout = {
  id: 'w1',
  week: 1,
  day: 1,
  name: 'Easy run',
  duration: 30,
  intensity: 'low',
  completed: false,
}

describe('WorkoutItem', () => {
  it('renders workout details', () => {
    render(<WorkoutItem workout={workout} onToggle={jest.fn()} />)

    expect(screen.getByText('Easy run')).toBeInTheDocument()
    expect(screen.getByText('00:30')).toBeInTheDocument()
    expect(screen.getByRole('checkbox')).not.toBeChecked()
  })

  it('calls onToggle with the workout id when the checkbox is clicked', async () => {
    const onToggle = jest.fn()
    render(<WorkoutItem workout={workout} onToggle={onToggle} />)

    await userEvent.click(screen.getByRole('checkbox'))

    expect(onToggle).toHaveBeenCalledWith('w1')
  })

  it('reflects the completed state', () => {
    render(<WorkoutItem workout={{ ...workout, completed: true }} onToggle={jest.fn()} />)

    expect(screen.getByRole('checkbox')).toBeChecked()
  })

  it('shows the formatted date when the workout has one', () => {
    render(<WorkoutItem workout={{ ...workout, date: '2026-09-04' }} onToggle={jest.fn()} />)

    expect(screen.getByText('04-09-26')).toBeInTheDocument()
  })

  it('renders without a date when the workout has none', () => {
    render(<WorkoutItem workout={workout} onToggle={jest.fn()} />)

    expect(screen.queryByText(/\d{2}-\d{2}-\d{2}/)).not.toBeInTheDocument()
  })

  it('renders an imported workout that has no duration or intensity', () => {
    const imported: Workout = { id: 'w2', week: 1, day: 2, name: 'Fuerza', completed: false }

    render(<WorkoutItem workout={imported} onToggle={jest.fn()} />)

    expect(screen.getByText('Fuerza')).toBeInTheDocument()
    expect(screen.queryByText('00:00')).not.toBeInTheDocument()
    expect(screen.queryByText(/low|moderate|high/)).not.toBeInTheDocument()
  })

  it('still shows a duration of zero minutes when one is set', () => {
    render(<WorkoutItem workout={{ ...workout, duration: 0 }} onToggle={jest.fn()} />)

    expect(screen.getByText('00:00')).toBeInTheDocument()
  })

  it('shows the intensity badge when present', () => {
    render(<WorkoutItem workout={workout} onToggle={jest.fn()} />)

    expect(screen.getByText('low')).toBeInTheDocument()
  })
})
