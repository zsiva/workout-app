import { render, screen } from '@testing-library/react'
import { ActivityIcon } from './ActivityIcon'
import type { ActivityType } from '../../types/activity'

describe('ActivityIcon', () => {
  it('renders the icon for a known activity type', () => {
    render(<ActivityIcon type="run" />)

    expect(screen.getByText('🏃')).toBeInTheDocument()
  })

  it('renders a different icon per type', () => {
    render(<ActivityIcon type="swim" />)

    expect(screen.getByText('🏊')).toBeInTheDocument()
  })

  it('falls back to a default icon for an unrecognized type', () => {
    render(<ActivityIcon type={'unknown' as ActivityType} />)

    expect(screen.getByText('🏋️')).toBeInTheDocument()
  })

  it('is hidden from the accessibility tree, since it is decorative', () => {
    const { container } = render(<ActivityIcon type="run" />)

    expect(container.querySelector('[aria-hidden="true"]')).toBeInTheDocument()
  })
})
