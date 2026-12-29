import { keepFinger } from '../device/keep-finger'

interface HeldFinger {
  // Whether the hold was long enough to open the choices.
  isHeldOpen: () => boolean
  onLose: () => void
}

// For something that is held first and then slid over its choices, such as a
// message in a chat. A quick move still scrolls the page. After the hold the
// frame around it takes the finger over and keeps it, which Android only allows
// a view that the finger comes to anew.
export function useHeldFinger({ isHeldOpen, onLose }: HeldFinger) {
  function loseBeforeOpen() {
    if (isHeldOpen() == false) {
      onLose()
    }
  }

  const contentTouches = {
    onResponderTerminate: loseBeforeOpen,
    onResponderTerminationRequest: giveFingerAway,
  }

  const frameTouches = {
    onMoveShouldSetResponderCapture: isHeldOpen,
    onResponderGrant: keepFinger,
    onResponderTerminate: onLose,
    onResponderTerminationRequest: refuseToGive,
  }

  return { contentTouches, frameTouches }
}

function giveFingerAway() {
  return true
}

function refuseToGive() {
  return false
}
