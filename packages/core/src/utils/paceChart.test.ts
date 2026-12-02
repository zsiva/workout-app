import { getPaceAxis, getRunningPaceSeries } from './paceChart'
import type { Activity } from '../types/activity'

const activity = (overrides: Partial<Activity> = {}): Activity => ({
  id: 'a',
  date: '2026-03-10',
  distanceKm: 10,
  durationSeconds: 3000,
  type: 'run',
  ...overrides,
})

describe('getRunningPaceSeries', () => {
  it('returns one point per run with its pace in seconds per km', () => {
    expect(getRunningPaceSeries([activity()], 2026)).toEqual([
      { date: '2026-03-10', paceSecondsPerKm: 300 },
    ])
  })

  it('orders points oldest first regardless of input order', () => {
    const series = getRunningPaceSeries(
      [activity({ id: 'b', date: '2026-05-01' }), activity({ id: 'a', date: '2026-02-01' })],
      2026,
    )

    expect(series.map((p) => p.date)).toEqual(['2026-02-01', '2026-05-01'])
  })

  it('keeps separate points for multiple runs on the same day', () => {
    const series = getRunningPaceSeries(
      [activity({ id: 'a' }), activity({ id: 'b', distanceKm: 5, durationSeconds: 1800 })],
      2026,
    )

    expect(series.map((p) => p.paceSecondsPerKm)).toEqual([300, 360])
  })

  it('ignores activities that are not runs', () => {
    const series = getRunningPaceSeries(
      [activity({ type: 'bike' }), activity({ type: 'walk' }), activity({ type: 'other' })],
      2026,
    )

    expect(series).toEqual([])
  })

  it('ignores runs from other years', () => {
    const series = getRunningPaceSeries(
      [activity({ date: '2025-12-31' }), activity({ date: '2027-01-01' })],
      2026,
    )

    expect(series).toEqual([])
  })

  it('skips runs whose pace cannot be computed', () => {
    const series = getRunningPaceSeries(
      [activity({ distanceKm: 0 }), activity({ durationSeconds: 0 })],
      2026,
    )

    expect(series).toEqual([])
  })

  it('returns an empty series for no activities', () => {
    expect(getRunningPaceSeries([], 2026)).toEqual([])
  })

  it('does not mutate the input array', () => {
    const input = [
      activity({ id: 'b', date: '2026-05-01' }),
      activity({ id: 'a', date: '2026-02-01' }),
    ]

    getRunningPaceSeries(input, 2026)

    expect(input.map((a) => a.id)).toEqual(['b', 'a'])
  })
})

describe('getPaceAxis', () => {
  it('snaps to 30 s gridlines around the data', () => {
    // 6:12 .. 7:20
    expect(getPaceAxis([372, 440])).toEqual({ min: 360, max: 450, ticks: [360, 390, 420, 450] })
  })

  it('switches to 60 s gridlines when the spread is wide', () => {
    // 5:10 .. 9:40 = 270 s spread
    expect(getPaceAxis([310, 580])).toEqual({
      min: 300,
      max: 600,
      ticks: [300, 360, 420, 480, 540, 600],
    })
  })

  it('keeps 30 s gridlines at exactly the spread threshold', () => {
    expect(getPaceAxis([360, 600]).ticks).toEqual([360, 390, 420, 450, 480, 510, 540, 570, 600])
  })

  it('gives a single pace a non-zero-height range around it', () => {
    expect(getPaceAxis([417])).toEqual({ min: 390, max: 420, ticks: [390, 420] })
  })

  it('opens the range up when every pace sits exactly on a gridline', () => {
    expect(getPaceAxis([360, 360])).toEqual({ min: 330, max: 390, ticks: [330, 360, 390] })
  })

  it('always contains every pace', () => {
    const paces = [391, 402, 437, 444]
    const { min, max } = getPaceAxis(paces)

    expect(min).toBeLessThanOrEqual(Math.min(...paces))
    expect(max).toBeGreaterThanOrEqual(Math.max(...paces))
  })

  it('returns a usable default for no data', () => {
    const { min, max, ticks } = getPaceAxis([])

    expect(max).toBeGreaterThan(min)
    expect(ticks.length).toBeGreaterThan(1)
  })
})
