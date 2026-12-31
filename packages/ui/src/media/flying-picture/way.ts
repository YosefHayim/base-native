export interface PicturePlace {
  left: number
  top: number
  width: number
  height: number
}

export interface RoomSize {
  width: number
  height: number
}

// What was measured, all from the corner of the window. A drawn phone can stand
// there smaller than it is.
export interface MeasuredPlaces {
  picture: PicturePlace
  screen: PicturePlace
  room: PicturePlace
  // Where the screen rests in the room once it has arrived.
  screenAtRest: PicturePlace
  roomSize: RoomSize
}

// Where the picture is seen right now, also on a screen that is moving.
export function readSeenPlace({ picture, room, roomSize }: MeasuredPlaces) {
  return placeInside(picture, room, {
    left: 0,
    top: 0,
    ...roomSize,
  })
}

// Where the picture will be when its screen has stopped moving.
export function readPlaceAtRest({
  picture,
  screen,
  screenAtRest,
}: MeasuredPlaces) {
  return placeInside(picture, screen, screenAtRest)
}

function placeInside(
  picture: PicturePlace,
  seen: PicturePlace,
  real: PicturePlace,
): PicturePlace {
  const shrunk = seen.width / real.width

  return {
    left: real.left + (picture.left - seen.left) / shrunk,
    top: real.top + (picture.top - seen.top) / shrunk,
    width: picture.width / shrunk,
    height: picture.height / shrunk,
  }
}

// A picture outside, such as in a row far down the list, has nowhere to fly.
export function isInSight(place: PicturePlace, room: RoomSize) {
  const { x, y } = readMiddle(place)

  return (
    place.width > 0 && x >= 0 && x <= room.width && y >= 0 && y <= room.height
  )
}

// The place after a part of the way, for a picture that turns back halfway.
export function readPlaceOnWay(
  from: PicturePlace,
  to: PicturePlace,
  share: number,
): PicturePlace {
  function move(start: number, end: number) {
    return start + (end - start) * share
  }

  return {
    left: move(from.left, to.left),
    top: move(from.top, to.top),
    width: move(from.width, to.width),
    height: move(from.height, to.height),
  }
}

// The picture is drawn once, in its larger size, and only its place and scale
// change on the way.
export function describePlace(place: PicturePlace, drawnSide: number) {
  const { x, y } = readMiddle(place)

  return {
    translateX: x - drawnSide / 2,
    translateY: y - drawnSide / 2,
    scale: place.width / drawnSide,
  }
}

function readMiddle({ left, top, width, height }: PicturePlace) {
  return { x: left + width / 2, y: top + height / 2 }
}
