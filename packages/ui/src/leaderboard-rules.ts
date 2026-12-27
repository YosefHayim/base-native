export interface LeaderboardPlayer {
  id: string
  name: string
  points: number
  // How many places somebody went up, or down below zero, since last time.
  moved?: number
}

export interface RankedPlayer extends LeaderboardPlayer {
  rank: number
}

export const ROW_HEIGHT = 56
export const PODIUM_PLACES = 3

// The first stands in the middle, the second beside it where reading starts.
const PLACES_FROM_START = [1, 0, 2]

// Equal points share a rank, and the next one is skipped: 1, 2, 2, 4.
export function rankPlayers(
  players: readonly LeaderboardPlayer[],
): RankedPlayer[] {
  const sortedPlayers = [...players].sort(function byMostPoints(first, second) {
    return second.points - first.points
  })

  const rankedPlayers: RankedPlayer[] = []

  for (const [index, player] of sortedPlayers.entries()) {
    const playerAbove = rankedPlayers.at(-1)
    let rank = index + 1

    if (playerAbove != null && playerAbove.points == player.points) {
      rank = playerAbove.rank
    }

    rankedPlayers.push({ ...player, rank })
  }

  return rankedPlayers
}

export function readPodiumStart(index: number, placeWidth: number): number {
  const placesFromStart = PLACES_FROM_START[index] ?? 0

  return placesFromStart * placeWidth
}

export function describeMoved(moved: number): string {
  if (moved > 0) {
    return `up ${moved}`
  }

  if (moved < 0) {
    return `down ${Math.abs(moved)}`
  }

  return ''
}
