// The plate that a button stands on. The button gives it to its movement, so it
// lies one step inside.
export function findPlate(button: HTMLElement): HTMLElement {
  const plate = button.firstElementChild

  if (plate instanceof HTMLElement) {
    return plate
  }

  throw new Error('This button has no plate')
}
