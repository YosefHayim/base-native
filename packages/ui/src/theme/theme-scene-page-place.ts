import type { ViewStyle } from 'react-native'

import type { Point } from './spread-outlines'
import type { PageBoard, PageCut, PagePiece } from './theme-scene'
import { turnPoint } from './theme-scene-looks'

interface PageSize {
  width: number
  height: number
}

// The board moves the page. The frame in it cuts, and the page in the frame is
// moved back by the same way: it stands still while only its edge moves.
interface PagePlace {
  board: ViewStyle
  frame: ViewStyle
  content: ViewStyle
}

type CutPlace = Omit<PagePlace, 'board'>

const OVAL_SIDE = 1000

// Android stops with an error when a view loses this setting.
const STILL_BOARD: ViewStyle = { backfaceVisibility: 'visible' }

const HIDDEN_PLACE: PagePlace = {
  board: { ...STILL_BOARD, opacity: 0 },
  frame: {},
  content: {},
}

export function placePiece(
  piece: PagePiece | undefined,
  size: PageSize,
): PagePlace {
  if (piece == null) {
    return HIDDEN_PLACE
  }

  let board = STILL_BOARD

  if (piece.board != null) {
    board = placeBoard(piece.board, size)
  }

  return { board, ...placeCut(piece.cut, size) }
}

function placeCut(cut: PageCut | undefined, size: PageSize): CutPlace {
  if (cut == null) {
    return { frame: {}, content: {} }
  }

  switch (cut.phoneCut.kind) {
    case 'line':
      return cutAlongLine(cut.phoneCut, size)

    case 'oval':
      return cutAsOval(cut.phoneCut, size)

    case 'box':
      return cutAsBox(cut.phoneCut, size)
  }
}

function placeBoard(board: PageBoard, { width }: PageSize): ViewStyle {
  const { pin, angle, lean, turn = 0, corner = 0, edge } = board
  const { shift, scale, viewingDistance } = flattenDepth(board, width)

  let boxShadow = 'none'

  if (edge != null) {
    const shadow = turnPoint(edge, -angle)

    boxShadow = `${shadow.x}px ${shadow.y}px 0px ${edge.color}`
  }

  return {
    overflow: 'hidden',
    backfaceVisibility: 'hidden',
    borderRadius: corner,
    boxShadow,
    transformOrigin: [pin.x, pin.y, 0],
    opacity: 1,
    transform: [
      { scale },
      { perspective: viewingDistance },
      { translateX: shift.x },
      { translateY: shift.y },
      { rotateX: `${lean}deg` },
      { rotateY: `${turn}deg` },
      { rotate: `${angle}deg` },
    ],
  }
}

// React Native can't move a view towards the eye. Seen from the eye it's the same
// as a smaller or larger view that is looked at from another distance.
export function flattenDepth(board: PageBoard, width: number) {
  const { x, y, lean, turn = 0, depth = 0, faceDepth = 0 } = board
  const { viewingDistance = width * 3 } = board
  const leanAngle = (lean * Math.PI) / 180
  const turnAngle = (turn * Math.PI) / 180

  const face = {
    x: Math.sin(turnAngle) * faceDepth,
    y: -Math.sin(leanAngle) * Math.cos(turnAngle) * faceDepth,
    towardsEye: Math.cos(leanAngle) * Math.cos(turnAngle) * faceDepth,
  }
  const distanceToFace = viewingDistance + depth - face.towardsEye

  return {
    shift: { x: x + face.x, y: y + face.y },
    scale: viewingDistance / distanceToFace,
    viewingDistance: distanceToFace,
  }
}

type LineCut = Extract<PageCut['phoneCut'], { kind: 'line' }>
type OvalCut = Extract<PageCut['phoneCut'], { kind: 'oval' }>
type BoxCut = Extract<PageCut['phoneCut'], { kind: 'box' }>

function cutAsBox({ box }: BoxCut, size: PageSize): CutPlace {
  return {
    frame: {
      top: box.top,
      left: box.left,
      right: 'auto',
      bottom: 'auto',
      width: box.width,
      height: box.height,
      overflow: 'hidden',
    },
    content: {
      ...placeContent(size),
      transform: [{ translateX: -box.left }, { translateY: -box.top }],
    },
  }
}

// A square so large that only one of its sides crosses the screen.
function cutAlongLine(cut: LineCut, size: PageSize): CutPlace {
  const side = (size.width + size.height) * 2
  const turn = (Math.atan2(cut.arrow.x, -cut.arrow.y) * 180) / Math.PI

  const middle = {
    x: cut.through.x + (cut.arrow.x * side) / 2,
    y: cut.through.y + (cut.arrow.y * side) / 2,
  }
  const fromMiddle = turnPoint(measureToMiddle(size, middle), -turn)

  return {
    frame: {
      ...placeSquare(side),
      transform: [
        { translateX: middle.x - side / 2 },
        { translateY: middle.y - side / 2 },
        { rotate: `${turn}deg` },
      ],
    },
    content: {
      ...placeContent(size),
      transform: [
        { translateX: side / 2 + fromMiddle.x - size.width / 2 },
        { translateY: side / 2 + fromMiddle.y - size.height / 2 },
        { rotate: `${-turn}deg` },
      ],
    },
  }
}

function cutAsOval(cut: OvalCut, size: PageSize): CutPlace {
  const { middle, turn, radiusAcross, radiusAlong } = cut
  const wide = Math.max((radiusAlong * 2) / OVAL_SIDE, 0.001)
  const high = Math.max((radiusAcross * 2) / OVAL_SIDE, 0.001)
  const fromMiddle = turnPoint(measureToMiddle(size, middle), -turn)

  return {
    frame: {
      ...placeSquare(OVAL_SIDE),
      borderRadius: OVAL_SIDE / 2,
      transform: [
        { translateX: middle.x - OVAL_SIDE / 2 },
        { translateY: middle.y - OVAL_SIDE / 2 },
        { rotate: `${turn}deg` },
        { scaleX: wide },
        { scaleY: high },
      ],
    },
    content: {
      ...placeContent(size),
      transform: [
        { translateX: OVAL_SIDE / 2 + fromMiddle.x / wide - size.width / 2 },
        { translateY: OVAL_SIDE / 2 + fromMiddle.y / high - size.height / 2 },
        { scaleX: 1 / wide },
        { scaleY: 1 / high },
        { rotate: `${-turn}deg` },
      ],
    },
  }
}

function measureToMiddle({ width, height }: PageSize, middle: Point): Point {
  return { x: width / 2 - middle.x, y: height / 2 - middle.y }
}

function placeSquare(side: number): ViewStyle {
  return {
    top: 0,
    left: 0,
    right: 'auto',
    bottom: 'auto',
    width: side,
    height: side,
    overflow: 'hidden',
  }
}

function placeContent({ width, height }: PageSize): ViewStyle {
  return { position: 'absolute', top: 0, left: 0, flex: 0, width, height }
}
