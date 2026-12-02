import { races } from '@workout-app/core'
import { RaceItem } from './RaceItem'

export const RacesList = () => {
  if (races.length === 0) {
    return <p className="text-sm text-slate-500">No races found.</p>
  }

  return (
    <ul className="flex flex-col gap-3">
      {races.map((race) => (
        <RaceItem key={race.id} race={race} />
      ))}
    </ul>
  )
}
