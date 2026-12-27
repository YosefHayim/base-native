export type CallConnection = 'good' | 'weak' | 'theirsWeak' | 'lost'

export type CallWarning = 'lost' | 'talkingWhileMuted' | 'weak' | 'theirsWeak'

interface CallMoment {
  connection: CallConnection
  isMuted: boolean
  // How loud your own voice is, from 0 to 1.
  voiceLevel: number
}

const LEVEL_OF_A_SPOKEN_WORD = 0.25

// Several things can be wrong at once. Only the one that hurts most is said.
export function pickCallWarning({
  connection,
  isMuted,
  voiceLevel,
}: CallMoment): CallWarning | null {
  if (connection == 'lost') {
    return 'lost'
  }

  if (isMuted && voiceLevel >= LEVEL_OF_A_SPOKEN_WORD) {
    return 'talkingWhileMuted'
  }

  if (connection == 'good') {
    return null
  }

  return connection
}

export function writeCallTime(seconds: number) {
  const wholeSeconds = Math.max(0, Math.floor(seconds))
  const hours = Math.floor(wholeSeconds / 3600)
  const minutes = Math.floor((wholeSeconds % 3600) / 60)
  const secondsText = writeTwoDigits(wholeSeconds % 60)

  if (hours > 0) {
    return `${hours}:${writeTwoDigits(minutes)}:${secondsText}`
  }

  return `${minutes}:${secondsText}`
}

function writeTwoDigits(amount: number) {
  return String(amount).padStart(2, '0')
}

export interface TileSize {
  width: number
  height: number
}

export interface TilePlace {
  x: number
  y: number
}

export interface TileRoom {
  // What the tile can move in.
  room: TileSize
  tile: TileSize
  // The space it keeps to each edge.
  edges: { top: number; bottom: number; side: number }
}

export type TileCorner = 'topLeft' | 'topRight' | 'bottomRight' | 'bottomLeft'

const CORNERS_CLOCKWISE: readonly TileCorner[] = [
  'topLeft',
  'topRight',
  'bottomRight',
  'bottomLeft',
]

export function placeInCorner(
  corner: TileCorner,
  { room, tile, edges }: TileRoom,
): TilePlace {
  const left = edges.side
  const right = room.width - tile.width - edges.side
  const top = edges.top
  const bottom = room.height - tile.height - edges.bottom

  const places = {
    topLeft: { x: left, y: top },
    topRight: { x: right, y: top },
    bottomRight: { x: right, y: bottom },
    bottomLeft: { x: left, y: bottom },
  }

  return places[corner]
}

export function findNearestCorner(
  place: TilePlace,
  tileRoom: TileRoom,
): TileCorner {
  const distances = CORNERS_CLOCKWISE.map(function measure(corner) {
    const cornerPlace = placeInCorner(corner, tileRoom)

    return Math.hypot(cornerPlace.x - place.x, cornerPlace.y - place.y)
  })

  const shortestDistance = Math.min(...distances)

  const nearestCorner = CORNERS_CLOCKWISE.find(
    function isNearest(_corner, position) {
      return distances[position] == shortestDistance
    },
  )

  return nearestCorner ?? 'topRight'
}

// An arrow key that points out of the room leaves the tile where it is.
export function moveCornerWithKey(corner: TileCorner, key: string): TileCorner {
  const isAtTop = corner == 'topLeft' || corner == 'topRight'
  const isAtLeft = corner == 'topLeft' || corner == 'bottomLeft'

  switch (key) {
    case 'ArrowUp':
      return joinCorner(true, isAtLeft)

    case 'ArrowDown':
      return joinCorner(false, isAtLeft)

    case 'ArrowLeft':
      return joinCorner(isAtTop, true)

    case 'ArrowRight':
      return joinCorner(isAtTop, false)

    default:
      return corner
  }
}

function joinCorner(isAtTop: boolean, isAtLeft: boolean): TileCorner {
  if (isAtTop && isAtLeft) {
    return 'topLeft'
  }

  if (isAtTop) {
    return 'topRight'
  }

  if (isAtLeft) {
    return 'bottomLeft'
  }

  return 'bottomRight'
}

export function pickNextCorner(corner: TileCorner): TileCorner {
  const position = CORNERS_CLOCKWISE.indexOf(corner)
  const nextPosition = (position + 1) % CORNERS_CLOCKWISE.length

  return CORNERS_CLOCKWISE[nextPosition] ?? 'topRight'
}
