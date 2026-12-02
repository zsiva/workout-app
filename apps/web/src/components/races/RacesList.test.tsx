import { render, screen } from '@testing-library/react'
import { RacesList } from './RacesList'
import { races } from '@workout-app/core'

describe('RacesList', () => {
  it('renders one item per curated race', () => {
    render(<RacesList />)

    expect(screen.getAllByRole('listitem')).toHaveLength(races.length)
  })

  it('renders every race name', () => {
    render(<RacesList />)

    for (const race of races) {
      expect(screen.getByText(race.name)).toBeInTheDocument()
    }
  })
})
