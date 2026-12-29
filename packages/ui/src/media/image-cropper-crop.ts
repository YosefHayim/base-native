// Turn the photo by `turn` degrees first. The other four are shares of the
// turned photo: 0.25 is a quarter of its width or height.
export interface ImageCrop {
  x: number
  y: number
  width: number
  height: number
  turn: number
}

// Where the frame lies on the photo. The photo is 1 high and `photoRatio` wide,
// and the center is measured from its middle, along its own sides.
export interface CropView {
  centerX: number
  centerY: number
  frameWidth: number
  turn: number
}

export interface CropShapes {
  photoRatio: number
  frameRatio: number
  maxZoom: number
}

export interface ScreenMove {
  acrossFrames: number
  downFrames: number
}

interface ZoomStep {
  zoom: number
  focus: ScreenMove
}

interface ViewMix {
  from: CropView
  to: CropView
  share: number
}

export interface PhotoPlace {
  zoom: number
  moveXShare: number
  moveYShare: number
  turn: number
}

export const FINE_TURN_LIMIT = 40

const QUARTER = 90
const STRETCH_SHARE = 0.16
const SAME_CROP_GAP = 0.0005
const SHARE_STEPS = 100000
const TURN_STEPS = 100
const MIDDLE = { acrossFrames: 0, downFrames: 0 }

export function createWidestView(shapes: CropShapes): CropView {
  return {
    centerX: 0,
    centerY: 0,
    frameWidth: readWidestFrame(0, shapes),
    turn: 0,
  }
}

export function readViewOfCrop(crop: ImageCrop, shapes: CropShapes): CropView {
  const turned = readTurnedPhoto(crop.turn, shapes)
  const across = (crop.x + crop.width / 2 - 0.5) * turned.width
  const down = (crop.y + crop.height / 2 - 0.5) * turned.height
  const center = turnToPhoto({ across, down }, crop.turn)

  const view = {
    centerX: center.across,
    centerY: center.down,
    frameWidth: crop.width * turned.width,
    turn: keepTurnShort(crop.turn),
  }

  return keepOnPhoto(view, shapes)
}

export function readCropOfView(view: CropView, shapes: CropShapes): ImageCrop {
  const turned = readTurnedPhoto(view.turn, shapes)
  const photoPoint = { across: view.centerX, down: view.centerY }
  const center = turnToScreen(photoPoint, view.turn)
  const width = view.frameWidth / turned.width
  const height = view.frameWidth / shapes.frameRatio / turned.height

  return {
    x: roundShare(center.across / turned.width + 0.5 - width / 2),
    y: roundShare(center.down / turned.height + 0.5 - height / 2),
    width: roundShare(width),
    height: roundShare(height),
    turn: Math.round(view.turn * TURN_STEPS) / TURN_STEPS,
  }
}

export function readCropRatio(crop: ImageCrop, photoRatio: number): number {
  const turned = readTurnedPhoto(crop.turn, { photoRatio })

  return (crop.width * turned.width) / (crop.height * turned.height)
}

export function isSameCrop(first: ImageCrop, second: ImageCrop): boolean {
  const gaps = [
    first.x - second.x,
    first.y - second.y,
    first.width - second.width,
    first.height - second.height,
    (first.turn - second.turn) / QUARTER,
  ]

  return gaps.every(function isTooSmallToSee(gap) {
    return Math.abs(gap) < SAME_CROP_GAP
  })
}

export function isSameView(first: CropView, second: CropView): boolean {
  return (
    first.centerX == second.centerX &&
    first.centerY == second.centerY &&
    first.frameWidth == second.frameWidth &&
    first.turn == second.turn
  )
}

// The frame never shows a place without a photo.
export function keepOnPhoto(view: CropView, shapes: CropShapes): CropView {
  const widest = readWidestFrame(view.turn, shapes)
  const narrowest = widest / shapes.maxZoom
  const frameWidth = keepBetween(view.frameWidth, narrowest, widest)
  const reach = readReach({ ...view, frameWidth }, shapes)

  return {
    centerX: keepBetween(view.centerX, -reach.across, reach.across),
    centerY: keepBetween(view.centerY, -reach.down, reach.down),
    frameWidth,
    turn: view.turn,
  }
}

// Past its edge the photo follows the finger less and less.
export function stretchPastEdge(view: CropView, shapes: CropShapes): CropView {
  const kept = keepOnPhoto(view, shapes)
  const furthest = kept.frameWidth * STRETCH_SHARE

  return {
    ...kept,
    centerX: kept.centerX + readStretch(view.centerX - kept.centerX, furthest),
    centerY: kept.centerY + readStretch(view.centerY - kept.centerY, furthest),
  }
}

function readStretch(pulled: number, furthest: number): number {
  return (furthest * pulled) / (furthest * 2 + Math.abs(pulled))
}

// The photo follows the finger, so the frame goes the other way on it.
export function moveView(
  view: CropView,
  move: ScreenMove,
  shapes: CropShapes,
): CropView {
  const frameHeight = view.frameWidth / shapes.frameRatio
  const screenMove = {
    across: move.acrossFrames * view.frameWidth,
    down: move.downFrames * frameHeight,
  }
  const photoMove = turnToPhoto(screenMove, view.turn)

  return {
    ...view,
    centerX: view.centerX - photoMove.across,
    centerY: view.centerY - photoMove.down,
  }
}

export function readZoom(view: CropView, shapes: CropShapes): number {
  return readWidestFrame(view.turn, shapes) / view.frameWidth
}

// The spot under the fingers stays under the fingers. The focus is its distance
// from the middle of the frame.
export function zoomView(
  view: CropView,
  { zoom, focus }: ZoomStep,
  shapes: CropShapes,
): CropView {
  const nextZoom = keepBetween(zoom, 1, shapes.maxZoom)
  const spotToMiddle = moveView(view, turnAround(focus), shapes)
  const widest = readWidestFrame(view.turn, shapes)
  const closerView = { ...spotToMiddle, frameWidth: widest / nextZoom }

  return moveView(closerView, focus, shapes)
}

export function zoomFromMiddle(
  view: CropView,
  zoom: number,
  shapes: CropShapes,
): CropView {
  const zoomedView = zoomView(view, { zoom, focus: MIDDLE }, shapes)

  return keepOnPhoto(zoomedView, shapes)
}

// Turns around the middle of the frame and comes as close as it was before.
export function turnView(
  view: CropView,
  turn: number,
  shapes: CropShapes,
): CropView {
  const zoom = readZoom(view, shapes)
  const frameWidth = readWidestFrame(turn, shapes) / zoom

  return keepOnPhoto({ ...view, frameWidth, turn: keepTurnShort(turn) }, shapes)
}

export function readQuarterTurn(turn: number): number {
  return Math.round(turn / QUARTER) * QUARTER
}

export function readFineTurn(turn: number): number {
  const fineTurn = turn - readQuarterTurn(turn)

  return Math.round(fineTurn * TURN_STEPS) / TURN_STEPS
}

export function mixViews(
  { from, to, share }: ViewMix,
  shapes: CropShapes,
): CropView {
  if (share >= 1) {
    return to
  }

  const turnChange = keepTurnShort(to.turn - from.turn)

  const view = {
    centerX: from.centerX + (to.centerX - from.centerX) * share,
    centerY: from.centerY + (to.centerY - from.centerY) * share,
    frameWidth: from.frameWidth + (to.frameWidth - from.frameWidth) * share,
    turn: from.turn + turnChange * share,
  }

  if (turnChange == 0) {
    return view
  }

  // In the middle of a turn the corners need a closer photo.
  return keepOnPhoto(view, shapes)
}

// How a photo that just covers the unturned frame has to be moved, turned and
// brought closer. The moves are shares of its own width and height.
export function placePhoto(view: CropView, shapes: CropShapes): PhotoPlace {
  const zoom = readWidestFrame(0, shapes) / view.frameWidth
  const photoPoint = { across: view.centerX, down: view.centerY }
  const center = turnToScreen(photoPoint, view.turn)

  return {
    zoom,
    moveXShare: (-center.across / shapes.photoRatio) * zoom,
    moveYShare: -center.down * zoom,
    turn: view.turn,
  }
}

// The photo's width at that size, as a share of the frame's width.
export function readCoverShare(shapes: CropShapes): number {
  return shapes.photoRatio / readWidestFrame(0, shapes)
}

function readWidestFrame(turn: number, shapes: CropShapes): number {
  const { photoRatio, frameRatio } = shapes
  const { cosine, sine } = readTurnSides(turn)
  const limitAcross = photoRatio / (cosine + sine / frameRatio)
  const limitDown = 1 / (sine + cosine / frameRatio)

  return Math.min(limitAcross, limitDown)
}

function readReach(view: CropView, shapes: CropShapes) {
  const { cosine, sine } = readTurnSides(view.turn)
  const frameHeight = view.frameWidth / shapes.frameRatio
  const frameAcross = view.frameWidth * cosine + frameHeight * sine
  const frameDown = view.frameWidth * sine + frameHeight * cosine

  return {
    across: Math.max((shapes.photoRatio - frameAcross) / 2, 0),
    down: Math.max((1 - frameDown) / 2, 0),
  }
}

function readTurnedPhoto(
  turn: number,
  { photoRatio }: Pick<CropShapes, 'photoRatio'>,
) {
  const { cosine, sine } = readTurnSides(turn)

  return {
    width: photoRatio * cosine + sine,
    height: photoRatio * sine + cosine,
  }
}

function readTurnSides(turn: number) {
  const radians = toRadians(turn)

  return {
    cosine: Math.abs(Math.cos(radians)),
    sine: Math.abs(Math.sin(radians)),
  }
}

interface FlatPoint {
  across: number
  down: number
}

function turnToScreen({ across, down }: FlatPoint, turn: number): FlatPoint {
  const radians = toRadians(turn)
  const cosine = Math.cos(radians)
  const sine = Math.sin(radians)

  return {
    across: across * cosine - down * sine,
    down: across * sine + down * cosine,
  }
}

function turnToPhoto(point: FlatPoint, turn: number): FlatPoint {
  return turnToScreen(point, -turn)
}

function turnAround(move: ScreenMove): ScreenMove {
  return { acrossFrames: -move.acrossFrames, downFrames: -move.downFrames }
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

// Three quarters to the right are one quarter to the left.
function keepTurnShort(turn: number): number {
  const wholeTurns = Math.ceil((turn - 180) / 360)

  return turn - wholeTurns * 360
}

function keepBetween(amount: number, least: number, most: number): number {
  return Math.min(Math.max(amount, least), most)
}

function roundShare(share: number): number {
  return Math.round(share * SHARE_STEPS) / SHARE_STEPS
}
