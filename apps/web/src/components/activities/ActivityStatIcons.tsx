import type { ReactNode } from 'react'

const StatIcon = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    className="h-4 w-4 shrink-0 text-slate-500"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
)

export const DistanceIcon = () => (
  <StatIcon>
    <circle cx="6" cy="18" r="2" />
    <circle cx="18" cy="6" r="2" />
    <path d="M6 16C6 9 18 15 18 8" />
  </StatIcon>
)

export const TimeIcon = () => (
  <StatIcon>
    <circle cx="12" cy="13" r="8" />
    <path d="M12 13V9M9 2h6M12 2v3" />
  </StatIcon>
)

export const PaceIcon = () => (
  <StatIcon>
    <path d="M4 17a8 8 0 1 1 16 0" />
    <path d="M12 17l4-5" />
  </StatIcon>
)
