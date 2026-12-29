export interface Place {
  x: number
  y: number
}

export interface Tap extends Place {
  time: number
}

export interface HeartFlight {
  across: number[]
  down: number[]
}

export const AGAIN_MILLISECONDS = 280
export const FLIGHT_STOPS = [0, 0.2, 0.4, 0.6, 0.8, 1]

const NEARBY_DISTANCE = 60
const HEART_LEANS = [-12, 9, -5, 16, -18, 5]

// The second tap of a double tap, or one more in a quick row of them.
export function isTapAgain(earlier: Tap | null, tap: Tap): boolean {
  if (earlier == null) {
    return false
  }

  const waited = tap.time - earlier.time
  const distance = Math.hypot(tap.x - earlier.x, tap.y - earlier.y)

  return waited <= AGAIN_MILLISECONDS && distance <= NEARBY_DISTANCE
}

// Every heart of a quick row leans another way, always in the same order.
export function pickHeartLean(heartNumber: number): number {
  return HEART_LEANS[heartNumber % HEART_LEANS.length] ?? 0
}

// A curve to the goal: first mostly sideways, then mostly up or down, like
// something thrown. One place for each of the FLIGHT_STOPS.
export function planFlight(from: Place, goal: Place): HeartFlight {
  const wayAcross = goal.x - from.x
  const wayDown = goal.y - from.y

  return {
    across: FLIGHT_STOPS.map(function moveAcross(share) {
      return wayAcross * share * (2 - share)
    }),
    down: FLIGHT_STOPS.map(function moveDown(share) {
      return wayDown * share * share
    }),
  }
}
