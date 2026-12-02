import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { BottomNav } from './BottomNav'

const tabs = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'plan', label: 'Workout Plan' },
]

describe('BottomNav', () => {
  it('renders every tab', () => {
    render(<BottomNav tabs={tabs} activeTab="dashboard" onChange={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Dashboard' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Workout Plan' })).toBeInTheDocument()
  })

  it('marks the active tab with aria-current', () => {
    render(<BottomNav tabs={tabs} activeTab="plan" onChange={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Workout Plan' })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('button', { name: 'Dashboard' })).not.toHaveAttribute('aria-current')
  })

  it('calls onChange with the clicked tab id', async () => {
    const onChange = jest.fn()
    render(<BottomNav tabs={tabs} activeTab="dashboard" onChange={onChange} />)

    await userEvent.click(screen.getByRole('button', { name: 'Workout Plan' }))

    expect(onChange).toHaveBeenCalledWith('plan')
  })
})
