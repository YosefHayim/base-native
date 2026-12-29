// Everything of the header that scrolls away under the bar takes a seat in the
// bar: first the picture, then the title, then the main action.

export const SEATED_PICTURE_HEIGHT = 28

export interface PicturePlace {
  // From the side where people start to read.
  start: number
  top: number
  width: number
  height: number
}

interface HeaderMeasures {
  picture: PicturePlace
  // Where the title ends in the page.
  titleEnd: number
  barHeight: number
  seatStart: number
  seatTop: number
}

export interface PictureJourney {
  // How far the page scrolls until the picture is seated.
  distance: number
  smallestScale: number
  moveDown: number
  moveTowardsEnd: number
}

export function readLeavingDistance(end: number, barHeight: number): number {
  return Math.max(end - barHeight, 1)
}

// The picture is seated when nothing of its place in the page is left to see.
// Beside a title it hurries, because the title needs the seat next to it.
export function describePictureJourney({
  picture,
  titleEnd,
  barHeight,
  seatStart,
  seatTop,
}: HeaderMeasures): PictureJourney {
  const pictureEnd = picture.top + picture.height

  return {
    distance: readLeavingDistance(Math.min(pictureEnd, titleEnd), barHeight),
    smallestScale: SEATED_PICTURE_HEIGHT / picture.height,
    moveDown: seatTop - picture.top,
    moveTowardsEnd: seatStart - picture.start,
  }
}

// About two words of the title on each of its two lines.
const LEAST_TITLE_ROOM = 96

interface BarRoom {
  frameWidth: number
  // With the picture before it and the action after it.
  titleStart: number
  titleEndGap: number
}

// In a narrow bar the title matters more than a small picture.
export function hasRoomForPicture({
  frameWidth,
  titleStart,
  titleEndGap,
}: BarRoom): boolean {
  return frameWidth - titleStart - titleEndGap >= LEAST_TITLE_ROOM
}

const TAKES_A_SEAT_WITHIN = 24

export function describeSeating(leavingDistance: number): [number, number] {
  return [
    Math.max(leavingDistance - TAKES_A_SEAT_WITHIN, 0),
    Math.max(leavingDistance, 1),
  ]
}

// Pressed and read only once it can be seen better than the large one.
export function isSeated(scrolledDown: number, leavingDistance: number) {
  const [start, end] = describeSeating(leavingDistance)

  return scrolledDown >= (start + end) / 2
}
