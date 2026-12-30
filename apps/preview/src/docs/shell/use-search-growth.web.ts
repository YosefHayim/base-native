import { type ComponentRef, useEffect, useRef } from 'react'
import type { View } from 'react-native'

const OPEN_TIMING = {
  duration: 420,
  easing: 'cubic-bezier(.2,1,.3,1)',
}

const CLOSE_TIMING = {
  duration: 220,
  easing: 'cubic-bezier(.4,0,.6,1)',
  fill: 'forwards' as const,
}

// The search panel grows out of the field in the top bar and goes back into it.
// Only the look moves: the field has the keyboard from the first moment.
export function useSearchGrowth(onClose: () => void) {
  const panelRef = useRef<ComponentRef<typeof View>>(null)
  const isClosing = useRef(false)

  useEffect(function growFromField() {
    // In the browser a View is an element of the page.
    const panel: unknown = panelRef.current

    if (panel instanceof HTMLElement == false || prefersStill()) {
      return
    }

    panel.animate([writeFieldShape(panel), PANEL_SHAPE], OPEN_TIMING)
  }, [])

  function close() {
    const panel: unknown = panelRef.current

    if (panel instanceof HTMLElement == false || prefersStill()) {
      onClose()

      return
    }

    if (isClosing.current) {
      return
    }

    isClosing.current = true

    const shrinking = panel.animate(
      [PANEL_SHAPE, writeFieldShape(panel)],
      CLOSE_TIMING,
    )

    shrinking.onfinish = onClose
  }

  return { panelRef, close }
}

const PANEL_SHAPE = {
  translate: '0 0',
  clipPath: 'inset(0px 0px 0px 0px round 16px)',
  opacity: 1,
}

// The panel moved and cut down to the size and place of the field.
function writeFieldShape(panel: HTMLElement) {
  const field = document.querySelector('#docs-search')

  if (field == null) {
    return { ...PANEL_SHAPE, translate: '0 -24px', opacity: 0 }
  }

  const fieldBox = field.getBoundingClientRect()
  const panelBox = panel.getBoundingClientRect()
  const right = Math.max(panelBox.width - fieldBox.width, 0)
  const bottom = Math.max(panelBox.height - fieldBox.height, 0)

  return {
    translate: `${fieldBox.left - panelBox.left}px ${fieldBox.top - panelBox.top}px`,
    clipPath: `inset(0px ${right}px ${bottom}px 0px round 10px)`,
    opacity: 1,
  }
}

function prefersStill() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
