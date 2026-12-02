import { toDigitsOnly } from '../../utils/inputFilters'

export interface DurationParts {
  hours: string
  minutes: string
  seconds: string
}

interface DurationInputProps {
  label: string
  value: DurationParts
  onChange: (value: DurationParts) => void
}

interface PartConfig {
  key: keyof DurationParts
  caption: string
  placeholder: string
}

const PARTS: PartConfig[] = [
  { key: 'hours', caption: 'Hours', placeholder: '0' },
  { key: 'minutes', caption: 'Minutes', placeholder: '00' },
  { key: 'seconds', caption: 'Seconds', placeholder: '00' },
]

const MAX_DIGITS = 2

// Three digit-only boxes. Parts aren't capped at 59 here — 75 minutes is
// 1 h 15 min once the parts are summed — so there's nothing to validate.
export const DurationInput = ({ label, value, onChange }: DurationInputProps) => (
  <fieldset className="flex flex-col gap-1">
    <legend className="mb-1 text-sm font-medium text-slate-700">{label}</legend>

    <div className="grid grid-cols-3 gap-3">
      {PARTS.map(({ key, caption, placeholder }) => (
        <label key={key} className="flex flex-col gap-1">
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={MAX_DIGITS}
            placeholder={placeholder}
            value={value[key]}
            onChange={(e) => onChange({ ...value, [key]: toDigitsOnly(e.target.value) })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-center text-sm focus:border-emerald-500 focus:outline-none"
          />
          <span className="text-center text-xs text-slate-500">{caption}</span>
        </label>
      ))}
    </div>
  </fieldset>
)
