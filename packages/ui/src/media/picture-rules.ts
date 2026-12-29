export interface PictureSize {
  width: number
  height: number
}

// Shares of the picture, from its top left corner: 0.5 and 0.5 is the middle.
export interface PicturePoint {
  x: number
  y: number
}

export type PictureFit = 'cover' | 'contain'

export interface PictureFrame {
  picture: PictureSize
  box: PictureSize
  fit: PictureFit
  focus: PicturePoint
  zoom: number
}

interface AskedSize {
  box: PictureSize
  pixelDensity: number
  zoom: number
}

interface PictureSide {
  boxLength: number
  drawnLength: number
  focusShare: number
}

// Every box between two steps asks for the same file, so a server and a phone
// keep a few sizes of a picture and not hundreds.
const WIDTH_STEPS = [
  80, 160, 240, 320, 480, 640, 800, 1080, 1440, 1920, 2560,
] as const

const WIDEST_STEP = 2560

// More pixels than this can't be told apart, and the file gets much larger.
const DENSEST_USEFUL_SCREEN = 3

// Shorter than anybody can see. The picture was there already, so a fade would
// only make the screen flicker.
const NO_WAIT_MILLISECONDS = 90
const ARRIVAL_MILLISECONDS = 340

export function pickPixelSize({
  box,
  pixelDensity,
  zoom,
}: AskedSize): PictureSize {
  const usedDensity = Math.min(pixelDensity, DENSEST_USEFUL_SCREEN)
  const neededWidth = box.width * usedDensity * zoom

  const nextStep = WIDTH_STEPS.find(function isWideEnough(step) {
    return step >= neededWidth
  })

  const width = nextStep ?? WIDEST_STEP
  const height = Math.round((width * box.height) / box.width)

  return { width, height }
}

// A box that gets smaller keeps the sharper picture that is there already.
export function keepLargerSize(
  askedSize: PictureSize | null,
  nextSize: PictureSize,
): PictureSize {
  if (askedSize != null && askedSize.width >= nextSize.width) {
    return askedSize
  }

  return nextSize
}

// The point in focus comes as close to the middle of the box as it can without
// showing a place that has no picture.
export function placePicture({ picture, box, fit, focus, zoom }: PictureFrame) {
  const widthGrowth = box.width / picture.width
  const heightGrowth = box.height / picture.height
  let growth = Math.max(widthGrowth, heightGrowth)

  if (fit == 'contain') {
    growth = Math.min(widthGrowth, heightGrowth)
  }

  const width = picture.width * growth * Math.max(zoom, 1)
  const height = picture.height * growth * Math.max(zoom, 1)

  return {
    width,
    height,
    left: placeSide({
      boxLength: box.width,
      drawnLength: width,
      focusShare: focus.x,
    }),
    top: placeSide({
      boxLength: box.height,
      drawnLength: height,
      focusShare: focus.y,
    }),
  }
}

export function pickArrivalMilliseconds(waitedMilliseconds: number): number {
  if (waitedMilliseconds < NO_WAIT_MILLISECONDS) {
    return 0
  }

  return ARRIVAL_MILLISECONDS
}

export function hasSize(size: PictureSize | null): size is PictureSize {
  return size != null && size.width > 0 && size.height > 0
}

function placeSide({ boxLength, drawnLength, focusShare }: PictureSide) {
  if (drawnLength <= boxLength) {
    return (boxLength - drawnLength) / 2
  }

  const wantedPlace = boxLength / 2 - focusShare * drawnLength
  const furthestPlace = boxLength - drawnLength

  return Math.min(Math.max(wantedPlace, furthestPlace), 0)
}
