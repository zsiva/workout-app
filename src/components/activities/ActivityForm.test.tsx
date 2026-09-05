import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActivityForm } from './ActivityForm'

describe('ActivityForm', () => {
  it('defaults the date to today', () => {
    render(<ActivityForm onSubmit={jest.fn()} />)

    const today = new Date().toISOString().slice(0, 10)
    expect(screen.getByLabelText('Date')).toHaveValue(today)
  })

  it('does not submit when distance or duration is empty', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the parsed activity input', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '5.5')
    await userEvent.type(screen.getByLabelText('Duration (minutes)'), '30')
    await userEvent.click(screen.getByLabelText('Type'))
    await userEvent.click(screen.getByRole('option', { name: 'Cycling' }))
    await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        distanceKm: 5.5,
        durationMinutes: 30,
        type: 'bike',
      }),
    )
  })

  it('only allows one decimal point in the distance field', async () => {
    render(<ActivityForm onSubmit={jest.fn()} />)

    const distanceField = screen.getByLabelText('Distance (km)')
    await userEvent.type(distanceField, '5.5.5')

    expect(distanceField).toHaveValue('5.55')
  })

  it('clears distance and duration after submitting', async () => {
    render(<ActivityForm onSubmit={jest.fn()} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '5')
    await userEvent.type(screen.getByLabelText('Duration (minutes)'), '30')
    await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))

    expect(screen.getByLabelText('Distance (km)')).toHaveValue('')
    expect(screen.getByLabelText('Duration (minutes)')).toHaveValue('')
  })
})
