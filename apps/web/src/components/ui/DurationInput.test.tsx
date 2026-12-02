import { useState } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { DurationInput, type DurationParts } from './DurationInput'

const EMPTY: DurationParts = { hours: '', minutes: '', seconds: '' }

const Harness = ({
  initial = EMPTY,
  onChange,
}: {
  initial?: DurationParts
  onChange?: (v: DurationParts) => void
}) => {
  const [value, setValue] = useState(initial)

  return (
    <DurationInput
      label="Duration"
      value={value}
      onChange={(next) => {
        setValue(next)
        onChange?.(next)
      }}
    />
  )
}

describe('DurationInput', () => {
  it('renders a labelled group with hours, minutes and seconds boxes', () => {
    render(<Harness />)

    expect(screen.getByRole('group', { name: 'Duration' })).toBeInTheDocument()
    expect(screen.getByLabelText('Hours')).toBeInTheDocument()
    expect(screen.getByLabelText('Minutes')).toBeInTheDocument()
    expect(screen.getByLabelText('Seconds')).toBeInTheDocument()
  })

  it('shows the values it is given', () => {
    render(<Harness initial={{ hours: '1', minutes: '05', seconds: '09' }} />)

    expect(screen.getByLabelText('Hours')).toHaveValue('1')
    expect(screen.getByLabelText('Minutes')).toHaveValue('05')
    expect(screen.getByLabelText('Seconds')).toHaveValue('09')
  })

  it('reports each box change together with the other two', async () => {
    const onChange = jest.fn()
    render(<Harness onChange={onChange} />)

    await userEvent.type(screen.getByLabelText('Minutes'), '4')
    await userEvent.type(screen.getByLabelText('Seconds'), '7')

    expect(onChange).toHaveBeenLastCalledWith({ hours: '', minutes: '4', seconds: '7' })
  })

  it('accepts digits only', async () => {
    render(<Harness />)

    await userEvent.type(screen.getByLabelText('Minutes'), '4a-.5')

    expect(screen.getByLabelText('Minutes')).toHaveValue('45')
  })

  it('limits each box to two digits', async () => {
    render(<Harness />)

    await userEvent.type(screen.getByLabelText('Seconds'), '12345')

    expect(screen.getByLabelText('Seconds')).toHaveValue('12')
  })

  it('keeps leading zeros as typed', async () => {
    render(<Harness />)

    await userEvent.type(screen.getByLabelText('Seconds'), '08')

    expect(screen.getByLabelText('Seconds')).toHaveValue('08')
  })
})
