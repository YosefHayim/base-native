export type SwipeRest = 'shut' | 'leading' | 'trailing'

export interface SwipeRelease {
  offset: number
  // Points in a millisecond, positive toward the first buttons.
  velocity: number
  leadingWidth: number
  trailingWidth: number
  openFraction: number
}

export interface SwipePull {
  offset: number
  // How wide the buttons of each side are.
  leadingWidth: number
  trailingWidth: number
  // How far a side may be pulled when it has an action for a full pull.
  leadingFullWidth: number | null
  trailingFullWidth: number | null
}

const FLICK_VELOCITY = 0.3
// How much of the finger's way the row still follows past the buttons.
const RUBBER_SHARE = 0.3
const FULL_PULL_SHARE = 0.6
const SHORTEST_EXTRA_PULL = 40

export function pickSwipeRest(release: SwipeRelease): SwipeRest {
  const { offset, velocity, openFraction } = release

  if (offset > 0) {
    const staysOpen = isLeftOpen({
      distance: offset,
      velocity,
      width: release.leadingWidth,
      openFraction,
    })

    if (staysOpen) {
      return 'leading'
    }
  }

  if (offset < 0) {
    const staysOpen = isLeftOpen({
      distance: -offset,
      velocity: -velocity,
      width: release.trailingWidth,
      openFraction,
    })

    if (staysOpen) {
      return 'trailing'
    }
  }

  return 'shut'
}

// A flick decides by its direction. A slow finger decides by the distance.
function isLeftOpen(side: {
  distance: number
  velocity: number
  width: number
  openFraction: number
}) {
  if (side.width <= 0 || side.velocity <= -FLICK_VELOCITY) {
    return false
  }

  if (side.velocity >= FLICK_VELOCITY) {
    return true
  }

  return side.distance > side.width * side.openFraction
}

// Where the row is drawn while a finger pulls it to the given offset.
export function stretchPull(pull: SwipePull) {
  if (pull.offset >= 0) {
    return stretchSide(pull.offset, pull.leadingWidth, pull.leadingFullWidth)
  }

  const distance = stretchSide(
    -pull.offset,
    pull.trailingWidth,
    pull.trailingFullWidth,
  )

  return -distance
}

function stretchSide(
  distance: number,
  buttonsWidth: number,
  fullWidth: number | null,
) {
  // A side without buttons does not move at all.
  if (buttonsWidth <= 0) {
    return 0
  }

  if (fullWidth != null) {
    return Math.min(distance, fullWidth)
  }

  if (distance <= buttonsWidth) {
    return distance
  }

  return buttonsWidth + (distance - buttonsWidth) * RUBBER_SHARE
}

// Whether letting go here runs the action of the full pull.
export function isFullPull(options: {
  distance: number
  buttonsWidth: number
  rowWidth: number
}) {
  const shortestDistance = options.buttonsWidth + SHORTEST_EXTRA_PULL
  const shareDistance = options.rowWidth * FULL_PULL_SHARE

  return options.distance >= Math.max(shortestDistance, shareDistance)
}
