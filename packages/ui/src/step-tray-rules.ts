interface NamedStep {
  id: string
}

interface TrayPull {
  movedDown: number
  // Points per millisecond at the moment the finger lets go.
  downSpeed: number
  trayHeight: number
}

const FAR_ENOUGH = 0.35
const FLICK_SPEED = 0.6
const SMALLEST_FLICK = 24
const MOST_LIFT = 26
const DOUBLE_TAP_MILLISECONDS = 350

// An id that no step has, such as one of an older version, starts at the first.
export function findStepIndex(
  steps: readonly NamedStep[],
  stepId: string | undefined,
): number {
  const index = steps.findIndex(function isWanted(step) {
    return step.id == stepId
  })

  return Math.max(index, 0)
}

// Null after the last step: then the tray is finished.
export function pickNextStepId(
  steps: readonly NamedStep[],
  stepIndex: number,
): string | null {
  return steps[stepIndex + 1]?.id ?? null
}

// The next step has its button in the same place. The second tap of a double tap
// would press that one too, and it may be the one that pays or deletes.
export function isSecondTap(pressedAt: number, lastPressedAt: number): boolean {
  return pressedAt - lastPressedAt < DOUBLE_TAP_MILLISECONDS
}

// Null at the first step: then going back closes the tray.
export function pickEarlierStepId(
  steps: readonly NamedStep[],
  stepIndex: number,
): string | null {
  if (stepIndex == 0) {
    return null
  }

  return steps[stepIndex - 1]?.id ?? null
}

// Down it follows the finger. Up it gives way less and less, because there is
// nothing above it.
export function readTrayShift(movedDown: number): number {
  if (movedDown >= 0) {
    return movedDown
  }

  const movedUp = -movedDown

  return -(MOST_LIFT * movedUp) / (movedUp + MOST_LIFT * 3)
}

export function isPulledAway({
  movedDown,
  downSpeed,
  trayHeight,
}: TrayPull): boolean {
  if (movedDown >= trayHeight * FAR_ENOUGH) {
    return true
  }

  return movedDown >= SMALLEST_FLICK && downSpeed >= FLICK_SPEED
}
