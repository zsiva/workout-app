import type { Race } from '@workout-app/core'

interface RaceItemProps {
  race: Race
}

export const RaceItem = ({ race }: RaceItemProps) => {
  let titleElement = <p className="text-sm font-semibold text-slate-900">{race.name}</p>

  if (race.url) {
    titleElement = (
      <a
        href={race.url}
        target="_blank"
        rel="noreferrer"
        className="text-sm font-semibold text-emerald-700 hover:underline"
      >
        {race.name}
      </a>
    )
  }

  return (
    <li className="rounded-lg border border-slate-200 bg-white p-4">
      {titleElement}

      <p className="mt-1 text-sm text-slate-600">
        {race.date} · {race.location}
      </p>

      <div className="mt-2 flex flex-wrap gap-1">
        {race.distances.map((distance) => (
          <span
            key={distance}
            className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600"
          >
            {distance}
          </span>
        ))}
      </div>
    </li>
  )
}
