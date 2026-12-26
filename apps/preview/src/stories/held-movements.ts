import { act } from 'react'
import { Animated } from 'react-native'
import { spyOn } from 'storybook/test'

// In tests every movement ends at once. This holds them, so a story can look at
// the moment in between and then let them end.
export function holdMovements() {
  // A new movement of the same value replaces the one before it.
  const endings = new Map<unknown, () => void>()

  spyOn(Animated, 'timing').mockImplementation(function holdMovement(
    value,
    { toValue, duration },
  ) {
    function start(onEnd?: (ending: { finished: boolean }) => void) {
      function end() {
        if (value instanceof Animated.Value && typeof toValue == 'number') {
          value.setValue(toValue)
        }

        onEnd?.({ finished: true })
      }

      if (duration == 0) {
        end()
        return
      }

      endings.set(value, end)
    }

    function stop() {
      endings.delete(value)
    }

    return { start, stop, reset: stop }
  })

  return async function endMovements() {
    const waitingEndings = Array.from(endings.values())

    endings.clear()

    await act(async function endAll() {
      for (const end of waitingEndings) {
        end()
      }
    })
  }
}
