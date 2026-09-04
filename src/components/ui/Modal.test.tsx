import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from './Modal'

describe('Modal', () => {
  it('renders its children', () => {
    render(
      <Modal onClose={jest.fn()}>
        <p>Modal content</p>
      </Modal>,
    )

    expect(screen.getByText('Modal content')).toBeInTheDocument()
  })

  it('calls onClose when the close button is clicked', async () => {
    const onClose = jest.fn()
    render(
      <Modal onClose={onClose}>
        <p>Modal content</p>
      </Modal>,
    )

    await userEvent.click(screen.getByRole('button', { name: 'Close' }))

    expect(onClose).toHaveBeenCalled()
  })

  it('calls onClose when clicking the backdrop', async () => {
    const onClose = jest.fn()
    const { container } = render(
      <Modal onClose={onClose}>
        <p>Modal content</p>
      </Modal>,
    )

    await userEvent.click(container.firstElementChild as Element)

    expect(onClose).toHaveBeenCalled()
  })

  it('does not call onClose when clicking inside the content', async () => {
    const onClose = jest.fn()
    render(
      <Modal onClose={onClose}>
        <p>Modal content</p>
      </Modal>,
    )

    await userEvent.click(screen.getByText('Modal content'))

    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose when Escape is pressed', async () => {
    const onClose = jest.fn()
    render(
      <Modal onClose={onClose}>
        <p>Modal content</p>
      </Modal>,
    )

    await userEvent.keyboard('{Escape}')

    expect(onClose).toHaveBeenCalled()
  })
})
