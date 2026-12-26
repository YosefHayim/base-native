import { act } from 'react'
import { Animated } from 'react-native'
import { spyOn } from 'storybook/test'

interface HeldMovement {
  moveToEnd: () => void
  tellEnd: () => void
}

// In tests every movement ends at once. This holds them, so a story can look at
// the moment in between and then let them end.
export function holdMovements() {
  // A new movement of the same value replaces the one before it.
  const heldMovements = new Map<unknown, HeldMovement>()

  spyOn(Animated, 'timing').mockImplementation(function holdMovement(
    value,
    { toValue, duration },
  ) {
    function moveToEnd() {
      if (value instanceof Animated.Value && typeof toValue == 'number') {
        value.setValue(toValue)
      }
    }

    function start(onEnd?: (ending: { finished: boolean }) => void) {
      function tellEnd() {
        onEnd?.({ finished: true })
      }

      if (duration == 0) {
        moveToEnd()
        tellEnd()
        return
      }

      heldMovements.set(value, { moveToEnd, tellEnd })
    }

    function stop() {
      heldMovements.delete(value)
    }

    return { start, stop, reset: stop }
  })

  // The last picture of the movement, just before the control hears of its end.
  async function showLastPicture() {
    await act(async function moveAll() {
      for (const movement of heldMovements.values()) {
        movement.moveToEnd()
      }
    })
  }

  async function endMovements() {
    await showLastPicture()

    const endedMovements = Array.from(heldMovements.values())

    heldMovements.clear()

    await act(async function tellAll() {
      for (const movement of endedMovements) {
        movement.tellEnd()
      }
    })
  }

  return { showLastPicture, endMovements }
}
