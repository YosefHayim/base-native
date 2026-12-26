import { Animated } from 'react-native'
import MovingAnimated from 'react-native-web/dist/vendor/react-native/Animated/AnimatedImplementation.js'

// A browser that cannot show the old and the new page at the same time covers the
// page instead, like a phone.
export function removeViewTransitions() {
  replace(document, 'startViewTransition', undefined)

  // In a test the Animated of the web jumps to the end of every movement, so
  // nothing could happen in the middle of one.
  replace(Animated, 'timing', MovingAnimated.timing)
}

// Call it before the story. What it returns puts everything back.
export function rememberBrowser() {
  const startTransition = document.startViewTransition
  const timing = Animated.timing

  return function restoreBrowser() {
    replace(document, 'startViewTransition', startTransition)
    replace(Animated, 'timing', timing)
  }
}

function replace(owner: object, name: string, replacement: unknown) {
  Object.defineProperty(owner, name, {
    configurable: true,
    value: replacement,
    writable: true,
  })
}
