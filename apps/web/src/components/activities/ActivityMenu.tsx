import { useRef, useState } from 'react'
import { useDismiss } from '../../hooks/useDismiss'

interface ActivityMenuProps {
  onDelete: () => void
}

// The "⋮" menu on an activity card. Edit will be added here as another item.
export const ActivityMenu = ({ onDelete }: ActivityMenuProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useDismiss(containerRef, isOpen, () => setIsOpen(false))

  const handleDelete = () => {
    setIsOpen(false)
    onDelete()
  }

  return (
    <div ref={containerRef} className="relative ml-auto self-start">
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label="Activity options"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100"
      >
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="5" r="1.75" />
          <circle cx="12" cy="12" r="1.75" />
          <circle cx="12" cy="19" r="1.75" />
        </svg>
      </button>

      {isOpen && (
        <div
          role="menu"
          className="absolute top-full right-0 z-20 mt-1 w-36 rounded-lg border border-slate-200 bg-white py-1 shadow-lg"
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleDelete}
            className="w-full px-3 py-2 text-left text-sm text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  )
}
