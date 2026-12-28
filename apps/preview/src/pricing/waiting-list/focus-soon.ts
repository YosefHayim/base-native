const FOCUS_MILLISECONDS = 50

// Waits until the new state is on the page, and until the Enter key has let go
// of the field.
export function focusSoon(selector: string) {
  setTimeout(function focusOnElement() {
    document
      .querySelector<HTMLElement>(selector)
      ?.focus({ preventScroll: true })
  }, FOCUS_MILLISECONDS)
}
