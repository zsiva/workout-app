import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ActivityForm } from './ActivityForm'
import { toLocalIsoDate } from '@workout-app/core'

const typeDuration = async ({ h, m, s }: { h?: string; m?: string; s?: string }) => {
  if (h) {
    await userEvent.type(screen.getByLabelText('Hours'), h)
  }

  if (m) {
    await userEvent.type(screen.getByLabelText('Minutes'), m)
  }

  if (s) {
    await userEvent.type(screen.getByLabelText('Seconds'), s)
  }
}

const submit = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Log activity' }))
}

describe('ActivityForm', () => {
  it('defaults the date to today', () => {
    render(<ActivityForm onSubmit={jest.fn()} />)

    expect(screen.getByLabelText('Date')).toHaveValue(toLocalIsoDate(new Date()))
  })

  describe('default date near midnight', () => {
    // Just after local midnight east of UTC (e.g. Spain), or just before it
    // west of UTC, the UTC calendar date differs from the local one — which is
    // when a toISOString()-based default shows the wrong day. (In UTC itself
    // the two can't differ, so this can't fail there.)
    const nearLocalMidnight = (): Date =>
      new Date().getTimezoneOffset() < 0
        ? new Date(2026, 11, 2, 0, 30)
        : new Date(2026, 11, 2, 23, 30)

    beforeEach(() => {
      jest.useFakeTimers()
      jest.setSystemTime(nearLocalMidnight())
    })

    afterEach(() => {
      jest.useRealTimers()
    })

    it('uses the local calendar date, not the UTC one', () => {
      render(<ActivityForm onSubmit={jest.fn()} />)

      expect(screen.getByLabelText('Date')).toHaveValue('2026-12-02')
    })
  })

  it('does not submit when distance or duration is empty', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await submit()

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not submit without a duration, even with a distance', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '5')
    await submit()

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not submit a duration of zero', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '5')
    await typeDuration({ h: '0', m: '00', s: '00' })
    await submit()

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('does not submit a duration without a distance', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await typeDuration({ m: '30' })
    await submit()

    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the parsed activity input', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '5.5')
    await typeDuration({ m: '30' })
    await userEvent.click(screen.getByLabelText('Type'))
    await userEvent.click(screen.getByRole('option', { name: 'Cycling' }))
    await submit()

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        distanceKm: 5.5,
        durationSeconds: 1800,
        type: 'bike',
      }),
    )
  })

  it('combines hours, minutes and seconds into total seconds', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '10')
    await typeDuration({ h: '1', m: '02', s: '03' })
    await submit()

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ durationSeconds: 3723 }))
  })

  it('treats blank boxes as zero', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '1')
    await typeDuration({ s: '45' })
    await submit()

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ durationSeconds: 45 }))
  })

  it('accepts more than 59 minutes or seconds', async () => {
    const onSubmit = jest.fn()
    render(<ActivityForm onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '12')
    await typeDuration({ m: '75', s: '90' })
    await submit()

    expect(onSubmit).toHaveBeenCalledWith(expect.objectContaining({ durationSeconds: 4590 }))
  })

  it('only allows one decimal point in the distance field', async () => {
    render(<ActivityForm onSubmit={jest.fn()} />)

    const distanceField = screen.getByLabelText('Distance (km)')
    await userEvent.type(distanceField, '5.5.5')

    expect(distanceField).toHaveValue('5.55')
  })

  it('clears distance and all three duration boxes after submitting', async () => {
    render(<ActivityForm onSubmit={jest.fn()} />)

    await userEvent.type(screen.getByLabelText('Distance (km)'), '5')
    await typeDuration({ h: '1', m: '30', s: '15' })
    await submit()

    expect(screen.getByLabelText('Distance (km)')).toHaveValue('')
    expect(screen.getByLabelText('Hours')).toHaveValue('')
    expect(screen.getByLabelText('Minutes')).toHaveValue('')
    expect(screen.getByLabelText('Seconds')).toHaveValue('')
  })
})
