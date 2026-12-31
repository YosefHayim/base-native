// How wide one letter is, as a share of the letter size. A bit more than most
// words need. A word of wide letters is cut off at the width of the picture.
const LETTER_WIDTH = 0.6

interface LabelOnPicture {
  label: string
  fontSize: number
  sidePadding: number
  avatarSide: number
}

// A label that is wider than its picture would cover the person beside it.
export function fitsOnPicture({
  label,
  fontSize,
  sidePadding,
  avatarSide,
}: LabelOnPicture) {
  const letterCount = Array.from(label).length
  const wordWidth = letterCount * fontSize * LETTER_WIDTH

  return wordWidth + sidePadding * 2 <= avatarSide
}
