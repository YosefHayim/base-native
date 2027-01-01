import { useEffect } from 'react'

// A phone's keyboard covers the page without changing its height. The style
// sheets read here which part of the window is still seen.
export function usePlaceAboveKeyboard() {
  useEffect(function followVisiblePart() {
    const visiblePart = window.visualViewport

    if (visiblePart == null) {
      return
    }

    function placeDialog() {
      if (visiblePart == null) {
        return
      }

      const { style } = document.documentElement

      style.setProperty('--seen-top', `${visiblePart.offsetTop}px`)
      style.setProperty('--seen-height', `${visiblePart.height}px`)
    }

    placeDialog()
    visiblePart.addEventListener('resize', placeDialog)
    visiblePart.addEventListener('scroll', placeDialog)

    return function stopFollowing() {
      visiblePart.removeEventListener('resize', placeDialog)
      visiblePart.removeEventListener('scroll', placeDialog)
    }
  }, [])
}
