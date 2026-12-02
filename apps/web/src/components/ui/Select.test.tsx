import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Select } from './Select'

const OPTIONS = [
  { value: 'run', label: 'Running' },
  { value: 'bike', label: 'Cycling' },
]

describe('Select', () => {
  it('shows the selected option\'s label', () => {
    render(<Select label="Type" value="bike" onChange={() => {}} options={OPTIONS} />)

    expect(screen.getByText('Cycling')).toBeInTheDocument()
  })

  it('opens the option list on click and calls onChange when an option is picked', async () => {
    const user = userEvent.setup()
    const handleChange = jest.fn()

    render(<Select label="Type" value="run" onChange={handleChange} options={OPTIONS} />)

    await user.click(screen.getByRole('button'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.click(screen.getByRole('option', { name: 'Cycling' }))

    expect(handleChange).toHaveBeenCalledWith('bike')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('closes the option list when clicking outside', async () => {
    const user = userEvent.setup()

    render(
      <div>
        <Select label="Type" value="run" onChange={() => {}} options={OPTIONS} />
        <button>Outside</button>
      </div>,
    )

    await user.click(screen.getByRole('button', { name: 'Type' }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.click(screen.getByText('Outside'))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('closes the option list on Escape', async () => {
    const user = userEvent.setup()

    render(<Select label="Type" value="run" onChange={() => {}} options={OPTIONS} />)

    await user.click(screen.getByRole('button', { name: 'Type' }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })
})
