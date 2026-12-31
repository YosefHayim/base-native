import { Dimensions, Platform } from 'react-native'
import type { PressedButton } from '../buttons/pressed-button'
import {
  type AnchorFrame,
  isAnchorGone,
} from '../overlays/floating-panel-rules'
import type { FlightRoute, ToastOpening } from './toast-flight-plan'

// An element of the page or a view on a phone. Both answer the same questions.
interface ScreenElement {
  getBoundingClientRect: () => AnchorFrame
  offsetWidth: number
  parentElement: unknown
  tagName: string
  getAttribute?: (name: string) => string | null
}

interface RouteQuestion {
  button: PressedButton | null
  toast: unknown
  toastRadius: number
  opening: ToastOpening
}

// Where the button is now, seen from the toast. Null when the toast has to
// arrive without it: no button, or one that is gone, off the screen or in
// another window.
export function readRoute({
  button,
  toast,
  toastRadius,
  opening,
}: RouteQuestion): FlightRoute | null {
  if (button == null || isScreenElement(button.node) == false) {
    return null
  }

  if (isScreenElement(toast) == false) {
    return null
  }

  const buttonFrame = button.node.getBoundingClientRect()
  const toastFrame = toast.getBoundingClientRect()

  if (buttonFrame.width == 0 || toastFrame.width == 0) {
    return null
  }

  if (isAnchorGone(buttonFrame, Dimensions.get('window'))) {
    return null
  }

  if (findWindow(button.node) != findWindow(toast)) {
    return null
  }

  // A page can show the app smaller than it is.
  const scale = toastFrame.width / toast.offsetWidth

  return {
    button: {
      left: (buttonFrame.left - toastFrame.left) / scale,
      top: (buttonFrame.top - toastFrame.top) / scale,
      width: buttonFrame.width / scale,
      height: buttonFrame.height / scale,
      radius: button.radius,
    },
    toast: {
      width: toastFrame.width / scale,
      height: toastFrame.height / scale,
      radius: toastRadius,
    },
    opening,
  }
}

function isScreenElement(node: unknown): node is ScreenElement {
  return (
    typeof node == 'object' &&
    node != null &&
    'getBoundingClientRect' in node &&
    typeof node.getBoundingClientRect == 'function'
  )
}

// The dialog or sheet around an element, or null for the page itself.
function findWindow(element: ScreenElement): ScreenElement | null {
  const windows = listOuterElements(element).filter(isWindow)

  // A browser puts every window beside the page, and the card inside one is
  // called modal too. On a phone a window can stand in another one.
  if (Platform.OS == 'web') {
    return windows.at(-1) ?? null
  }

  return windows[0] ?? null
}

function listOuterElements(element: ScreenElement): ScreenElement[] {
  const outerElements: ScreenElement[] = []
  let outer = element.parentElement

  while (isScreenElement(outer)) {
    outerElements.push(outer)
    outer = outer.parentElement
  }

  return outerElements
}

function isWindow(element: ScreenElement): boolean {
  if (element.getAttribute == null) {
    return element.tagName.includes('ModalHostView')
  }

  return element.getAttribute('aria-modal') == 'true'
}
