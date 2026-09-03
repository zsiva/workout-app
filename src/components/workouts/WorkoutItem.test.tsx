import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { WorkoutItem } from './WorkoutItem'
import type { Workout } from '../../types/workout'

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
    expect(screen.getByText('30 min')).toBeInTheDocument()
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
})
