import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PlanForm } from './PlanForm'

describe('PlanForm', () => {
  it('renders the default field values', () => {
    render(<PlanForm onSubmit={jest.fn()} isSubmitting={false} error={null} />)

    expect(screen.getByLabelText('Duration (weeks)')).toHaveValue('12')
    expect(screen.getByLabelText('Workouts / week')).toHaveValue('4')
    expect(screen.getByLabelText('Intensity')).toHaveTextContent('Moderate')
  })

  it('does not display a leading zero after clearing and retyping a digit', async () => {
    render(<PlanForm onSubmit={jest.fn()} isSubmitting={false} error={null} />)

    const weeksField = screen.getByLabelText('Duration (weeks)')
    await userEvent.clear(weeksField)
    await userEvent.type(weeksField, '08')

    expect(weeksField).toHaveValue('8')
  })

  it('ignores non-digit characters typed into a numeric field', async () => {
    render(<PlanForm onSubmit={jest.fn()} isSubmitting={false} error={null} />)

    const weeksField = screen.getByLabelText('Duration (weeks)')
    await userEvent.clear(weeksField)
    await userEvent.type(weeksField, '1e2.5')

    expect(weeksField).toHaveValue('125')
  })

  it('does not submit when the goal is empty', async () => {
    const onSubmit = jest.fn()
    render(<PlanForm onSubmit={onSubmit} isSubmitting={false} error={null} />)

    await userEvent.click(screen.getByRole('button', { name: 'Generate plan' }))

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the trimmed form values', async () => {
    const onSubmit = jest.fn()
    render(<PlanForm onSubmit={onSubmit} isSubmitting={false} error={null} />)

    await userEvent.type(screen.getByLabelText('Goal'), '  build endurance  ')
    await userEvent.click(screen.getByRole('button', { name: 'Generate plan' }))

    expect(onSubmit).toHaveBeenCalledWith({
      weeks: 12,
      goal: 'build endurance',
      intensity: 'moderate',
      workoutsPerWeek: 4,
    })
  })

  it('disables the submit button while submitting', () => {
    render(<PlanForm onSubmit={jest.fn()} isSubmitting error={null} />)

    expect(screen.getByRole('button', { name: 'Generating plan…' })).toBeDisabled()
  })

  it('shows the error message when provided', () => {
    render(<PlanForm onSubmit={jest.fn()} isSubmitting={false} error="Something went wrong" />)

    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })
})
