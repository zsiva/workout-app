import { render, screen } from '@testing-library/react'
import { RaceItem } from './RaceItem'
import type { Race } from '@workout-app/core'

describe('RaceItem', () => {
  it('renders the name as a link when a url is present', () => {
    const race: Race = {
      id: '1',
      name: 'City Run',
      date: 'October 2026',
      location: 'Valencia',
      distances: ['10K'],
      url: 'https://example.com',
    }
    render(<RaceItem race={race} />)

    const link = screen.getByRole('link', { name: 'City Run' })
    expect(link).toHaveAttribute('href', 'https://example.com')
  })

  it('renders the name as plain text when there is no url', () => {
    const race: Race = {
      id: '1',
      name: 'City Run',
      date: 'October 2026',
      location: 'Valencia',
      distances: ['10K'],
    }
    render(<RaceItem race={race} />)

    expect(screen.getByText('City Run')).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('shows the date, location and every distance', () => {
    const race: Race = {
      id: '1',
      name: 'City Run',
      date: 'October 25, 2026',
      location: 'Valencia',
      distances: ['10K', 'Half Marathon'],
    }
    render(<RaceItem race={race} />)

    expect(screen.getByText('October 25, 2026 · Valencia')).toBeInTheDocument()
    expect(screen.getByText('10K')).toBeInTheDocument()
    expect(screen.getByText('Half Marathon')).toBeInTheDocument()
  })
})
