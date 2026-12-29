export interface WheelMove {
  at: number
  travel: number
}

// Only the last moment of a drag tells how fast the finger let go.
const FLICK_MILLISECONDS = 80
// A flick rolls on for its speed times this.
const ROLL_MILLISECONDS = 320
const FASTEST_SPEED = 5
const SHORTEST_ROLL = 200
const LONGEST_ROLL = 1100
// The cubic slowdown starts three times as fast as its average speed.
const SLOWDOWN = 3

export function keepRecentMoves(
  moves: readonly WheelMove[],
  now: number,
): readonly WheelMove[] {
  return moves.filter(function isRecent(move) {
    return now - move.at <= FLICK_MILLISECONDS
  })
}

// In pixels per millisecond. A finger that rested before it let go has none.
export function readFlickSpeed(
  moves: readonly WheelMove[],
  releasedAt: number,
): number {
  const recentMoves = keepRecentMoves(moves, releasedAt)
  const firstMove = recentMoves.at(0)
  const lastMove = recentMoves.at(-1)

  if (firstMove == null || lastMove == null || lastMove.at <= firstMove.at) {
    return 0
  }

  const milliseconds = lastMove.at - firstMove.at
  const speed = (lastMove.travel - firstMove.travel) / milliseconds

  return Math.min(Math.max(speed, -FASTEST_SPEED), FASTEST_SPEED)
}

export function readRollDistance(speed: number): number {
  return speed * ROLL_MILLISECONDS
}

// Rolls on at the speed the finger had, so the wheel never jerks.
export function readRollMilliseconds(distance: number, speed: number): number {
  if (speed == 0) {
    return SHORTEST_ROLL
  }

  const milliseconds = (SLOWDOWN * Math.abs(distance)) / Math.abs(speed)

  return Math.min(Math.max(milliseconds, SHORTEST_ROLL), LONGEST_ROLL)
}
