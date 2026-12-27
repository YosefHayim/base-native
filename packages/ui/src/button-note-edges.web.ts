import type { SeenEdges } from './button-note-edges'

interface PageElement {
  parentElement: PageElement | null
  getBoundingClientRect: () => { left: number; right: number }
}

declare function getComputedStyle(element: PageElement): { overflowX: string }

// Between the closest edges that cut off what leaves them: those of a card, a
// scrolling list or the window.
export function readSeenEdges(button: unknown, screenWidth: number): SeenEdges {
  let left = 0
  let right = screenWidth

  if (isPageElement(button) == false) {
    return { left, right }
  }

  let parent = button.parentElement

  while (parent != null) {
    if (getComputedStyle(parent).overflowX != 'visible') {
      const frame = parent.getBoundingClientRect()

      left = Math.max(left, frame.left)
      right = Math.min(right, frame.right)
    }

    parent = parent.parentElement
  }

  return { left, right }
}

function isPageElement(button: unknown): button is PageElement {
  return (
    typeof button == 'object' && button != null && 'parentElement' in button
  )
}
