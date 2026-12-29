// What a drop needs to know about the button it comes out of or runs back into.
export interface PressedButton {
  // The button on the screen. What isn't a view of React Native is no button.
  node: unknown
  // The color of its plate, or null when it has none of its own.
  color: string | null
  radius: number
  // Told when a drop leaves the button, and when one runs back into it.
  onDrop?: (way: 'out' | 'in') => void
}

const REMEMBERED_MILLISECONDS = 1000

let latestButton: PressedButton | null = null
let forgetting: ReturnType<typeof setTimeout> | null = null

// A toast comes out of the button that called for it, and the app shouldn't have
// to name that button. So the last pressed one is kept for a moment, and never
// longer, so that a button that is gone doesn't stay in memory.
export const pressedButton = {
  remember(button: PressedButton) {
    if (forgetting != null) {
      clearTimeout(forgetting)
    }

    latestButton = button
    forgetting = setTimeout(forgetButton, REMEMBERED_MILLISECONDS)
  },

  read(): PressedButton | null {
    return latestButton
  },
}

function forgetButton() {
  latestButton = null
  forgetting = null
}
