// React Native Web 0.21 answers the space bar only on buttons, so a switch or a
// checkbox stays as it is. Version 0.22 answers it itself and uses up the key.
const ROLES_PRESSED_BY_SPACE = ['switch', 'checkbox', 'radio', 'tab']

interface PressedControl {
  tagName: string
  getAttribute: (name: string) => string | null
  click: () => void
}

interface SpaceKeyEvent {
  key: string
  repeat: boolean
  defaultPrevented: boolean
  target: PressedControl
  preventDefault: () => void
}

declare const document: {
  addEventListener: (
    name: 'keydown',
    listener: (event: SpaceKeyEvent) => void,
  ) => void
}

export function pressBySpace(event: SpaceKeyEvent) {
  if (event.key != ' ' || event.defaultPrevented) {
    return
  }

  const control = event.target
  const role = control.getAttribute('role')

  // The browser's own checkbox answers Space by itself.
  if (control.tagName == 'INPUT' || role == null) {
    return
  }

  if (ROLES_PRESSED_BY_SPACE.includes(role) == false) {
    return
  }

  if (control.getAttribute('aria-disabled') == 'true') {
    return
  }

  // The page would scroll otherwise.
  event.preventDefault()

  if (event.repeat == false) {
    control.click()
  }
}

export function followSpaceKey() {
  // A phone has no document, and pages are also built ahead of time.
  if (typeof document != 'undefined') {
    document.addEventListener('keydown', pressBySpace)
  }
}
