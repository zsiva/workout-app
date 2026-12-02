import type { InputHTMLAttributes } from 'react'
import { cn } from '../../utils/cn'

interface CheckboxProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export const Checkbox = ({ label, className, id, ...props }: CheckboxProps) => (
  <label htmlFor={id} className={cn('flex cursor-pointer items-center gap-2', className)}>
    <input
      id={id}
      type="checkbox"
      className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
      {...props}
    />
    <span>{label}</span>
  </label>
)
