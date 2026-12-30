import { useEffect, useEffectEvent } from 'react'

const DRAWER = '#docs-list, #docs-menu-button'
const BUTTON = '#docs-menu-button [role=button], #docs-menu-button button'

// Escape and a press outside close the drawer and go back to its button.
export function useDrawerDismiss(isOpen: boolean, onClose: () => void) {
  const close = useEffectEvent(function closeAndGoBack() {
    onClose()
    document.querySelector<HTMLElement>(BUTTON)?.focus()
  })

  useEffect(
    function followOutside() {
      if (isOpen == false || typeof document == 'undefined') {
        return
      }

      function handleKey(event: KeyboardEvent) {
        if (event.key == 'Escape') {
          close()
        }
      }

      function handlePress({ target }: MouseEvent) {
        if (target instanceof Element && target.closest(DRAWER) == null) {
          close()
        }
      }

      document.addEventListener('keydown', handleKey)
      document.addEventListener('click', handlePress, true)

      return function stopListening() {
        document.removeEventListener('keydown', handleKey)
        document.removeEventListener('click', handlePress, true)
      }
    },
    [isOpen],
  )
}
