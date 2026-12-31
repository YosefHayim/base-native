// A mark lies with its middle on the round edge of the picture, halfway between
// its highest or lowest point and its side. This is how far that place is from
// the corner of the square around the picture: 12 points on a picture of 80.
export function measureEdgeFromCorner(avatarSide: number) {
  return (avatarSide / 2) * (1 - Math.SQRT1_2)
}

export function placeMark(avatarSide: number, markSide: number) {
  return measureEdgeFromCorner(avatarSide) - markSide / 2
}
