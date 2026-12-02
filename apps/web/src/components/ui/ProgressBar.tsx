import { cn } from '../../utils/cn'

interface ProgressBarProps {
  percent: number
  label?: string
  className?: string
}

export const ProgressBar = ({ percent, label, className }: ProgressBarProps) => {
  const clamped = Math.min(100, Math.max(0, percent))

  return (
    <div className={cn('w-full', className)}>
      {label && (
        <div className="mb-1 flex justify-between text-sm text-slate-600">
          <span>{label}</span>
          <span>{clamped}%</span>
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 w-full overflow-hidden rounded-full bg-slate-200"
      >
        <div
          className="h-full rounded-full bg-emerald-600 transition-all"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}
