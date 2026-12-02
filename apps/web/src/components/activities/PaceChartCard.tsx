import {
  formatDate,
  formatPaceSeconds,
  getPaceAxis,
  getRunningPaceSeries,
  type Activity,
} from '@workout-app/core'

interface PaceChartCardProps {
  activities: Activity[]
  year?: number
}

const WIDTH = 320
const HEIGHT = 170
const PADDING = { top: 10, right: 12, bottom: 24, left: 40 }
const PLOT_WIDTH = WIDTH - PADDING.left - PADDING.right
const PLOT_HEIGHT = HEIGHT - PADDING.top - PADDING.bottom
const BASELINE_Y = PADDING.top + PLOT_HEIGHT

export const PaceChartCard = ({
  activities,
  year = new Date().getFullYear(),
}: PaceChartCardProps) => {
  const series = getRunningPaceSeries(activities, year)

  if (series.length === 0) {
    return (
      <div className="rounded-xl bg-white p-6 shadow-sm">
        <p className="text-sm font-semibold text-slate-900">Running pace {year}</p>
        <p className="mt-3 text-sm text-slate-500">No runs logged this year yet.</p>
      </div>
    )
  }

  const { min, max, ticks } = getPaceAxis(series.map((point) => point.paceSecondsPerKm))

  // Points are spaced evenly by run, not by calendar date. Slower paces sit
  // higher on the chart, faster ones lower.
  const toX = (index: number): number =>
    series.length === 1
      ? PADDING.left + PLOT_WIDTH / 2
      : PADDING.left + (index / (series.length - 1)) * PLOT_WIDTH
  const toY = (paceSecondsPerKm: number): number =>
    BASELINE_Y - ((paceSecondsPerKm - min) / (max - min)) * PLOT_HEIGHT

  const coordinates = series.map((point, index) => ({
    x: toX(index),
    y: toY(point.paceSecondsPerKm),
  }))
  const linePoints = coordinates.map(({ x, y }) => `${x},${y}`).join(' ')
  const areaPath = [
    `M ${coordinates[0].x},${BASELINE_Y}`,
    ...coordinates.map(({ x, y }) => `L ${x},${y}`),
    `L ${coordinates[coordinates.length - 1].x},${BASELINE_Y}`,
    'Z',
  ].join(' ')

  const firstDate = formatDate(series[0].date)
  const lastDate = formatDate(series[series.length - 1].date)

  return (
    <div className="rounded-xl bg-white p-6 shadow-sm">
      <p className="text-sm font-semibold text-slate-900">Running pace {year}</p>
      <p className="text-xs text-slate-400">
        min/km · {series.length === 1 ? '1 run' : `${series.length} runs`}
      </p>

      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="mt-3 w-full"
        role="img"
        aria-label={`Running pace in ${year}: ${series.length} runs from ${firstDate} to ${lastDate}`}
      >
        {ticks.map((tick) => (
          <g key={tick}>
            <line
              x1={PADDING.left}
              x2={WIDTH - PADDING.right}
              y1={toY(tick)}
              y2={toY(tick)}
              className="stroke-slate-200"
              strokeWidth={1}
            />
            <text
              x={PADDING.left - 6}
              y={toY(tick)}
              textAnchor="end"
              dominantBaseline="middle"
              className="fill-slate-500 text-[10px]"
            >
              {formatPaceSeconds(tick)}
            </text>
          </g>
        ))}

        {series.length > 1 && <path d={areaPath} className="fill-emerald-500/15" />}

        {series.length > 1 ? (
          <polyline
            points={linePoints}
            fill="none"
            className="stroke-emerald-500"
            strokeWidth={2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
        ) : (
          <circle cx={coordinates[0].x} cy={coordinates[0].y} r={4} className="fill-emerald-500" />
        )}

        <text
          x={PADDING.left}
          y={HEIGHT - 6}
          textAnchor="start"
          className="fill-slate-400 text-[10px]"
        >
          {firstDate}
        </text>
        {series.length > 1 && (
          <text
            x={WIDTH - PADDING.right}
            y={HEIGHT - 6}
            textAnchor="end"
            className="fill-slate-400 text-[10px]"
          >
            {lastDate}
          </text>
        )}
      </svg>
    </div>
  )
}
