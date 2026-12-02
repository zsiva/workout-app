import { useRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useDismiss } from './useDismiss'

const Harness = ({ isActive, onDismiss }: { isActive: boolean; onDismiss: () => void }) => {
  const ref = useRef<HTMLDivElement>(null)
  useDismiss(ref, isActive, onDismiss)

  return (
    <div>
      <div ref={ref}>
        <button>Inside</button>
      </div>
      <button>Outside</button>
    </div>
  )
}

describe('useDismiss', () => {
  it('dismisses on a press outside the element', async () => {
    const onDismiss = jest.fn()
    render(<Harness isActive onDismiss={onDismiss} />)

    await userEvent.click(screen.getByText('Outside'))

    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('does not dismiss on a press inside the element', async () => {
    const onDismiss = jest.fn()
    render(<Harness isActive onDismiss={onDismiss} />)

    await userEvent.click(screen.getByText('Inside'))

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('dismisses on Escape', async () => {
    const onDismiss = jest.fn()
    render(<Harness isActive onDismiss={onDismiss} />)

    await userEvent.keyboard('{Escape}')

    expect(onDismiss).toHaveBeenCalledTimes(1)
  })

  it('ignores other keys', async () => {
    const onDismiss = jest.fn()
    render(<Harness isActive onDismiss={onDismiss} />)

    await userEvent.keyboard('a{Enter}')

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('does nothing while inactive', async () => {
    const onDismiss = jest.fn()
    render(<Harness isActive={false} onDismiss={onDismiss} />)

    await userEvent.click(screen.getByText('Outside'))
    await userEvent.keyboard('{Escape}')

    expect(onDismiss).not.toHaveBeenCalled()
  })

  it('stops listening once it becomes inactive or unmounts', async () => {
    const onDismiss = jest.fn()
    const { rerender, unmount } = render(<Harness isActive onDismiss={onDismiss} />)

    rerender(<Harness isActive={false} onDismiss={onDismiss} />)
    await userEvent.click(screen.getByText('Outside'))
    expect(onDismiss).not.toHaveBeenCalled()

    rerender(<Harness isActive onDismiss={onDismiss} />)
    unmount()
    await userEvent.keyboard('{Escape}')
    expect(onDismiss).not.toHaveBeenCalled()
  })
})
