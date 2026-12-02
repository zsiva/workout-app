import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { PlanImport } from './PlanImport'

const csvFile = (text: string, name = 'plan.csv') => new File([text], name, { type: 'text/csv' })

const upload = async (text: string, name?: string) => {
  await userEvent.upload(screen.getByLabelText('CSV file'), csvFile(text, name))
}

// Explicit years so the result doesn't depend on today's date.
const TWO_WEEKS = [
  'Inicio\tLunes\tMartes\tMiércoles\tJueves\tViernes\tSábado\tDomingo',
  "21-Sep-2026\t💪 Fuerza\t5 km Z2\t🏊 Natación 30–40'\t—\t🧗 Escalada\tDescanso\t10 km Z2",
  '28-Sep-2026\tDescanso\t4.5km\t—\t5.5 km Z2\t—\t—\t7.5 km',
].join('\n')

describe('PlanImport', () => {
  it('has nothing to import until a file is chosen', () => {
    render(<PlanImport onImport={jest.fn()} />)

    expect(screen.getByRole('button', { name: 'Import plan' })).toBeDisabled()
    expect(screen.queryByText(/workouts? over/)).not.toBeInTheDocument()
  })

  it('previews the workout count, weeks, date range and skipped rest days', async () => {
    render(<PlanImport onImport={jest.fn()} />)

    await upload(TWO_WEEKS)

    expect(await screen.findByText('8 workouts over 2 weeks')).toBeInTheDocument()
    expect(screen.getByText('21-09-26 to 04-10-26 · 2 rest days skipped')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Import plan' })).toBeEnabled()
  })

  it('shows what the text became, without icons', async () => {
    render(<PlanImport onImport={jest.fn()} />)

    await upload(TWO_WEEKS)

    expect(await screen.findByText('Fuerza')).toBeInTheDocument()
    expect(screen.getByText("Natación 30–40'")).toBeInTheDocument()
    expect(screen.queryByText(/💪|🏊|🧗/u)).not.toBeInTheDocument()
  })

  it('lists only the first few workouts and says how many more there are', async () => {
    render(<PlanImport onImport={jest.fn()} />)

    await upload(TWO_WEEKS)

    expect(await screen.findByText('and 2 more…')).toBeInTheDocument()
  })

  it('uses the singular for one workout and one week', async () => {
    render(<PlanImport onImport={jest.fn()} />)

    await upload('21-Sep-2026\t5 km')

    expect(await screen.findByText('1 workout over 1 week')).toBeInTheDocument()
  })

  it('imports a plan named after the file', async () => {
    const onImport = jest.fn()
    render(<PlanImport onImport={onImport} />)

    await upload(TWO_WEEKS, 'autumn-block.csv')
    await userEvent.click(await screen.findByRole('button', { name: 'Import plan' }))

    expect(onImport).toHaveBeenCalledTimes(1)
    const plan = onImport.mock.calls[0][0]
    expect(plan.name).toBe('autumn-block')
    expect(plan.duration).toBe(2)
    expect(plan.workouts).toHaveLength(8)
  })

  it('lists rows that can’t be imported but still imports the rest', async () => {
    const onImport = jest.fn()
    render(<PlanImport onImport={onImport} />)

    await upload('21-Sep-2026\t5 km\noops\t6 km\n28-Sep-2026\t7 km')

    expect(await screen.findByText('1 row can’t be imported')).toBeInTheDocument()
    expect(screen.getByText('Line 2: Unrecognised week start "oops"')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Import plan' }))
    expect(onImport.mock.calls[0][0].workouts.map((w: { name: string }) => w.name)).toEqual([
      '5 km',
      '7 km',
    ])
  })

  it('says so when the file has no workouts, and cannot be imported', async () => {
    render(<PlanImport onImport={jest.fn()} />)

    await upload('Inicio\tLunes\tMartes\n21-Sep-2026\tDescanso\t—')

    expect(await screen.findByText('No workouts found in this file.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Import plan' })).toBeDisabled()
  })

  it('previews a different file when a new one is chosen', async () => {
    render(<PlanImport onImport={jest.fn()} />)

    await upload(TWO_WEEKS)
    expect(await screen.findByText('8 workouts over 2 weeks')).toBeInTheDocument()

    await upload('21-Sep-2026\t5 km')
    expect(await screen.findByText('1 workout over 1 week')).toBeInTheDocument()
  })
})
