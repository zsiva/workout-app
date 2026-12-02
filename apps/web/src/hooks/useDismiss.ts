import { useEffect, type RefObject } from 'react'

// While `isActive`, calls `onDismiss` when the user presses Escape or presses
// anywhere outside `ref`'s element — the usual close behaviour for dropdowns
// and popup menus.
export const useDismiss = (
  ref: RefObject<HTMLElement | null>,
  isActive: boolean,
  onDismiss: () => void,
): void => {
  useEffect(() => {
    if (!isActive) {
      return
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onDismiss()
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onDismiss()
      }
    }

    document.addEventListener('mousedown', handleMouseDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('mousedown', handleMouseDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [ref, isActive, onDismiss])
}
