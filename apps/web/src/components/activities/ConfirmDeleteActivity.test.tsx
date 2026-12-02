import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ConfirmDeleteActivity } from './ConfirmDeleteActivity'
import type { Activity } from '@workout-app/core'

const activity: Activity = {
  id: 'a1',
  date: '2026-11-27',
  distanceKm: 5.5,
  durationSeconds: 2195,
  type: 'bike',
}

describe('ConfirmDeleteActivity', () => {
  it('names the activity being deleted and warns it cannot be undone', () => {
    render(<ConfirmDeleteActivity activity={activity} onConfirm={jest.fn()} onCancel={jest.fn()} />)

    expect(screen.getByText('Delete this activity?')).toBeInTheDocument()
    expect(screen.getByText('Cycling · 27-11-26 · 5.5 km')).toBeInTheDocument()
    expect(screen.getByText('This can’t be undone.')).toBeInTheDocument()
  })

  it('calls onConfirm when Delete is clicked', async () => {
    const onConfirm = jest.fn()
    const onCancel = jest.fn()
    render(<ConfirmDeleteActivity activity={activity} onConfirm={onConfirm} onCancel={onCancel} />)

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }))

    expect(onConfirm).toHaveBeenCalledTimes(1)
    expect(onCancel).not.toHaveBeenCalled()
  })

  it('calls onCancel when Cancel is clicked', async () => {
    const onConfirm = jest.fn()
    const onCancel = jest.fn()
    render(<ConfirmDeleteActivity activity={activity} onConfirm={onConfirm} onCancel={onCancel} />)

    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(onCancel).toHaveBeenCalledTimes(1)
    expect(onConfirm).not.toHaveBeenCalled()
  })
})
