// Tick is one step, such as a switch or a notch of a dial. Success and warning
// are for the end of something.
export type Feeling = 'tick' | 'success' | 'warning'

export type Vibrate = (feeling: Feeling) => void

const SHORTEST_PAUSE_MILLISECONDS = 40

// One phone has one motor, so all controls share the pause.
const sharedMotor = { startedAt: 0 }

// A fast finger passes many steps at once, and the motor can't follow them all.
export function vibrateWithPauses(vibrate: Vibrate | null, feeling: Feeling) {
  if (vibrate == null) {
    return
  }

  const now = Date.now()

  if (now - sharedMotor.startedAt < SHORTEST_PAUSE_MILLISECONDS) {
    return
  }

  sharedMotor.startedAt = now
  vibrate(feeling)
}
