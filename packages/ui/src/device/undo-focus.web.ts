import { canMatchSelectors } from './browser-element'

interface FocusedElement {
  matches: (selector: string) => boolean
}

interface FrameElement {
  querySelector: (selector: string) => {
    focus: (options: { preventScroll: boolean }) => void
  } | null
}

// A mouse press gives the focus too, but nobody stays there with a mouse.
export function isKeyboardFocus(element: unknown): boolean {
  return (
    canMatchSelectors<FocusedElement>(element) &&
    element.matches(':focus-visible')
  )
}

// The pressed button is gone, and the focus goes to the one that came for it.
export function focusFirstButton(frame: unknown) {
  if (isFrame(frame)) {
    frame.querySelector('button')?.focus({ preventScroll: true })
  }
}

function isFrame(frame: unknown): frame is FrameElement {
  return typeof frame == 'object' && frame != null && 'querySelector' in frame
}
