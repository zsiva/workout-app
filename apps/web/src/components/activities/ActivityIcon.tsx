import { ACTIVITY_TYPES, type ActivityType } from '@workout-app/core'

interface ActivityIconProps {
  type: ActivityType
}

const FALLBACK_ICON = '🏋️'

export const ActivityIcon = ({ type }: ActivityIconProps) => {
  const icon = ACTIVITY_TYPES.find((t) => t.value === type)?.icon ?? FALLBACK_ICON

  return (
    <div
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl"
      aria-hidden
    >
      {icon}
    </div>
  )
}
