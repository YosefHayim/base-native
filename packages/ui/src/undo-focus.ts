// A phone has no focus after a press, only with a keyboard that is plugged in.
export function isKeyboardFocus(_element: unknown): boolean {
  return true
}

export function focusFirstButton(_frame: unknown) {}
