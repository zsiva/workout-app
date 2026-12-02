import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActivityMenu } from './ActivityMenu'

const openMenu = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Activity options' }))
}

describe('ActivityMenu', () => {
  it('is closed initially', () => {
    render(<ActivityMenu onDelete={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Activity options' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('opens a menu with a Delete item when the dots are clicked', async () => {
    render(<ActivityMenu onDelete={jest.fn()} />)

    await openMenu()

    expect(screen.getByRole('button', { name: 'Activity options' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
    expect(screen.getByRole('menuitem', { name: 'Delete' })).toBeInTheDocument()
  })

  it('closes the menu when the dots are clicked again', async () => {
    render(<ActivityMenu onDelete={jest.fn()} />)

    await openMenu()
    await openMenu()

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('calls onDelete and closes when Delete is chosen', async () => {
    const onDelete = jest.fn()
    render(<ActivityMenu onDelete={onDelete} />)

    await openMenu()
    await userEvent.click(screen.getByRole('menuitem', { name: 'Delete' }))

    expect(onDelete).toHaveBeenCalledTimes(1)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('closes on an outside click without deleting', async () => {
    const onDelete = jest.fn()
    render(
      <div>
        <ActivityMenu onDelete={onDelete} />
        <button>Outside</button>
      </div>,
    )

    await openMenu()
    await userEvent.click(screen.getByText('Outside'))

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(onDelete).not.toHaveBeenCalled()
  })

  it('closes on Escape without deleting', async () => {
    const onDelete = jest.fn()
    render(<ActivityMenu onDelete={onDelete} />)

    await openMenu()
    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(onDelete).not.toHaveBeenCalled()
  })
})
