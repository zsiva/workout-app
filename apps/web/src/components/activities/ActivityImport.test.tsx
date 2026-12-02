import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActivityImport } from './ActivityImport'
import type { Activity } from '@workout-app/core'

const csvFile = (text: string) => new File([text], 'activities.csv', { type: 'text/csv' })

const uploadCsv = async (text: string) => {
  await userEvent.upload(screen.getByLabelText('CSV file'), csvFile(text))
}

const TWO_ROWS = ['2026-11-22\t6,05\t\t0:42:12', '2026-11-27\t5,5\t\t0:36:35'].join('\n')

describe('ActivityImport', () => {
  it('shows nothing to import until a file is chosen', () => {
    render(<ActivityImport existingActivities={[]} onImport={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Import' })).toBeDisabled()
    expect(screen.queryByText(/to import/)).not.toBeInTheDocument()
  })

  it('previews how many activities the file will import', async () => {
    render(<ActivityImport existingActivities={[]} onImport={jest.fn()} />)

    await uploadCsv(TWO_ROWS)

    expect(await screen.findByText('2 activities to import')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Import 2 activities' })).toBeEnabled()
  })

  it('uses the singular for a single activity', async () => {
    render(<ActivityImport existingActivities={[]} onImport={jest.fn()} />)

    await uploadCsv('2026-11-22,6.05,0:42:12')

    expect(await screen.findByText('1 activity to import')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Import 1 activity' })).toBeInTheDocument()
  })

  it('hands the parsed activities to onImport when confirmed', async () => {
    const onImport = jest.fn()
    render(<ActivityImport existingActivities={[]} onImport={onImport} />)

    await uploadCsv(TWO_ROWS)
    await userEvent.click(await screen.findByRole('button', { name: 'Import 2 activities' }))

    expect(onImport).toHaveBeenCalledWith([
      { date: '2026-11-22', distanceKm: 6.05, durationSeconds: 2532, type: 'other' },
      { date: '2026-11-27', distanceKm: 5.5, durationSeconds: 2195, type: 'other' },
    ])
  })

  it('applies the chosen fallback type to rows without a type', async () => {
    const onImport = jest.fn()
    render(<ActivityImport existingActivities={[]} onImport={onImport} />)

    await uploadCsv(TWO_ROWS)
    await userEvent.click(screen.getByLabelText('Type for rows without one'))
    await userEvent.click(screen.getByRole('option', { name: 'Running' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Import 2 activities' }))

    expect(onImport.mock.calls[0][0].map((a: { type: string }) => a.type)).toEqual(['run', 'run'])
  })

  it('lists rows that can’t be imported with their line numbers, and still imports the valid ones', async () => {
    const onImport = jest.fn()
    render(<ActivityImport existingActivities={[]} onImport={onImport} />)

    await uploadCsv('2026-11-22,6,0:42:12\noops,5,0:30:00')

    expect(await screen.findByText('1 row can’t be imported')).toBeInTheDocument()
    expect(screen.getByText('Line 2: Unrecognised date "oops"')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Import 1 activity' }))
    expect(onImport).toHaveBeenCalledWith([
      { date: '2026-11-22', distanceKm: 6, durationSeconds: 2532, type: 'other' },
    ])
  })

  it('skips activities that are already logged and says so', async () => {
    const existing: Activity[] = [
      { id: 'a1', date: '2026-11-22', distanceKm: 6.05, durationSeconds: 2532, type: 'other' },
    ]
    const onImport = jest.fn()
    render(<ActivityImport existingActivities={existing} onImport={onImport} />)

    await uploadCsv(TWO_ROWS)

    expect(await screen.findByText('1 activity to import')).toBeInTheDocument()
    expect(screen.getByText('1 activity already logged, will be skipped.')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Import 1 activity' }))
    expect(onImport).toHaveBeenCalledWith([
      { date: '2026-11-27', distanceKm: 5.5, durationSeconds: 2195, type: 'other' },
    ])
  })

  it('disables the import button when every row is a duplicate', async () => {
    const existing: Activity[] = [
      { id: 'a1', date: '2026-11-22', distanceKm: 6, durationSeconds: 2532, type: 'other' },
    ]
    render(<ActivityImport existingActivities={existing} onImport={jest.fn()} />)

    await uploadCsv('2026-11-22,6,0:42:12')

    expect(await screen.findByText('0 activities to import')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Import' })).toBeDisabled()
  })

  it('says so when the file has no activities in it', async () => {
    render(<ActivityImport existingActivities={[]} onImport={jest.fn()} />)

    await uploadCsv('Date,Distance,Time')

    expect(await screen.findByText('No activities found in this file.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Import' })).toBeDisabled()
  })
})
