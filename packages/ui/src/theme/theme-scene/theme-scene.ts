import { type Box, drawBox, drawPolygon, type Point } from '../spread-outlines'

type SceneTheme = 'light' | 'dark'

// Colors of the page the drawing is on, or a fixed one that both themes share.
export type SceneColor = 'ink' | 'page' | 'rim' | 'fill' | 'none' | `#${string}`

export interface SceneGradient {
  from: Point
  to: Point
  stops: readonly { offset: number; color: SceneColor }[]
}

export interface SceneShape {
  path: string
  fill?: SceneColor | SceneGradient
  stroke?: SceneColor
  strokeWidth?: number
  opacity?: number
  transform?: string
  clip?: Box
}

// Drawings on a page are only seen where that page is seen.
export interface SceneArt {
  place: 'on-old-page' | 'on-new-page' | 'over-both'
  theme: SceneTheme
  shapes: SceneShape[]
  // Only seen inside of this outline, for a drawing on a page that moves.
  seenInside?: Point[]
}

// The part of the upper page that is left. A phone can only cut along a line or
// an oval, so it fills what is missing to the outline with the page color.
export interface PageCut {
  kind: 'cut'
  outline: Point[]
  phoneCut: LineCut | OvalCut | BoxCut
}

// A strip of the page. The outline must be the same box.
interface BoxCut {
  kind: 'box'
  box: Box
}

// The page is seen on the side the arrow points to.
interface LineCut {
  kind: 'line'
  through: Point
  arrow: Point
}

interface OvalCut {
  kind: 'oval'
  middle: Point
  radiusAlong: number
  radiusAcross: number
  turn: number
}

// A page as a board that turns around one place. Angles are in degrees.
export interface PageBoard {
  kind: 'board'
  pin: Point
  x: number
  y: number
  // Around the pin on the screen, over its level line, and around its upright one.
  angle: number
  lean: number
  turn?: number
  // How far it's pushed back, and how far its face stands in front of its middle.
  depth?: number
  faceDepth?: number
  // From the eye to the screen. Without it, three times the width of the page.
  viewingDistance?: number
  corner?: number
  edge?: { x: number; y: number; color: `#${string}` }
}

export type PageName = 'old' | 'new'

// A square of a page, seen in pixels. Only a browser can show a page like this.
export interface PageSquare {
  page: PageName
  // One of the sizes that its painter read. As large as the square, it has one color.
  pixelSize: number
  left: number
  top: number
  size: number
  // 1 fills its place exactly, less leaves a gap around it.
  grown: number
  // How far it floats above the page. Then it throws a hard shadow.
  lift: number
}

// A place { x, y } of a page is shown at
// { x: acrossX * x + downX * y + startX, y: acrossY * x + downY * y + startY }.
export interface TileMove {
  acrossX: number
  acrossY: number
  downX: number
  downY: number
  startX: number
  startY: number
}

// A piece of a page that is turned, folded or far from its place. Only a browser
// can show a page like this.
export interface PageTile {
  page: PageName
  // Where the piece lies on its page. Only what is inside of the outline is seen.
  box: Box
  outline?: Point[]
  move: TileMove
  // 'print' shows what is on the page there, and 'paper' only its plain color.
  look: 'print' | 'paper' | CardLook
  // 0 is as bright as the page, 1 is black, and -1 is white.
  shade: number
}

// One look at a page: whole, cut, moved, or first cut and then moved. A page can
// be there several times, and is seen only from its front.
export interface PagePiece {
  page: PageName
  cut?: PageCut
  board?: PageBoard
  // 0 is full light, 1 is black.
  shade?: number
}

export interface ScenePicture {
  // From the back to the front. A page without a piece isn't seen.
  pieces: PagePiece[]
  // Above both pages and below the drawings, from the back to the front.
  squares?: PageSquare[] | undefined
  tiles?: PageTile[] | undefined
  // How strong all tiles together are, from 0 to 1. Without it they are solid.
  tileStrength?: number
  art: SceneArt[]
  // Seen where no page is.
  backdrop?: { theme: SceneTheme; color: SceneColor }
}

export type UpperPage =
  { kind: 'whole' } | { kind: 'gone' } | PageCut | PageBoard

// Most scenes: one page lies still, and the other one above it is cut or moved.
export function layPages(
  pageOnTop: PageName,
  upperPage: UpperPage,
): PagePiece[] {
  const pageBelow = pickOtherPage(pageOnTop)

  switch (upperPage.kind) {
    case 'whole':
      return [{ page: pageOnTop }]

    case 'gone':
      return [{ page: pageBelow }]

    case 'cut':
      return [{ page: pageBelow }, { page: pageOnTop, cut: upperPage }]

    case 'board':
      return [{ page: pageBelow }, { page: pageOnTop, board: upperPage }]
  }
}

export interface PlacedPiece {
  piece: PagePiece
  // Counted for each page: 0 is the page itself, 1 its first further copy.
  copy: number
  // From the back to the front, starting with 1.
  place: number
}

export function placePieces(pieces: readonly PagePiece[]): PlacedPiece[] {
  const used = { old: 0, new: 0 }

  return pieces.map(function countCopy(piece, order) {
    const copy = used[piece.page]

    used[piece.page] += 1

    return { piece, copy, place: order + 1 }
  })
}

function pickOtherPage(page: PageName): PageName {
  if (page == 'old') {
    return 'new'
  }

  return 'old'
}

// How far the scene looks out while somebody points at the button. The same
// wish, followed calmly, by a light spring and by a heavy one.
export interface ScenePromise {
  calm: number
  spring: number
  springSpeed: number
  heavySpring: number
  heavySpeed: number
  look: Point
  clockSeconds: number
  isCheering: boolean
}

export type SceneAction =
  | { kind: 'resting' }
  // From 0 to 1, over the whole scene.
  | { kind: 'pressed'; time: number }
  | { kind: 'pulled'; x: number; y: number; speed: number }
  // y is where the hand let go.
  | { kind: 'finishing'; x: number; y: number; seconds: number }
  | { kind: 'rolling-up'; x: number; y: number; seconds: number }

export interface SceneScreen {
  width: number
  height: number
  button: Point
  // True once pieces of both pages can be painted.
  hasPagePixels?: boolean
  // Only for a scene that takes a page apart, once it can be painted.
  looseParts?: Record<PageName, readonly LoosePart[]> | undefined
}

// A letter, a sign, a picture or a card of a page, where the page shows it.
export interface LoosePart {
  box: Box
  // A card is only a color and a border, without what lies on it.
  card?: CardLook
}

export interface CardLook {
  fill: string
  border: string
  borderWidth: number
  corner: number
  opacity: number
}

export interface SceneMoment extends SceneScreen {
  isGettingDark: boolean
  action: SceneAction
  promise: ScenePromise
}

// A turned scene has to turn its sun and moon back.
export interface PlacedSceneMoment extends SceneMoment {
  isMirrored: boolean
}

export interface SceneRope {
  // Where a finger can take the rope, once it hangs out far enough.
  findEnd: (moment: SceneMoment) => Point | null
  readSecondsToFinish: (letGoAt: number, height: number) => number
  secondsToRollUp: number
}

// After a press only the drawings move at first. A little later both pages are
// there, and a scene may move them.
export const FIRST_STEPS_SECONDS = 0.13
export const PAGES_ARE_OPEN_AT = FIRST_STEPS_SECONDS + 0.005

// A story that brings the new theme. Its name is the one in the docs.
export interface ThemeScene {
  name: string
  secondsToDark: number
  secondsToLight: number
  // A press in the middle takes the story back, or waits for its quick end.
  secondPress: 'turns-back' | 'waits'
  draw: (moment: PlacedSceneMoment) => ScenePicture
  rope?: SceneRope
  // How often each page is there beyond the first time. Every further one costs a
  // whole page, so a phone should need very few.
  furtherCopies?: { old: number; new: number }
  // Only for a scene with squares or tiles.
  pagePainter?: PagePainter
  // True when nothing in the scene has a left and a right side. Then it's never
  // turned around for a button at the left.
  isSameFromBothSides?: boolean
}

// Paints pieces of a page. The scene that needs a painter brings it, so that an
// app without this scene doesn't have to carry it.
export interface PagePainter {
  // True when it paints with every pixel of the screen.
  isSharp: boolean
  // Null where the browser can't paint.
  readPage(page: PageToRead): PaintedPage | null
  drawPicture(canvas: object, picture: ScenePicture, pages: PaintedPages): void
  // Only for a scene that takes a page apart.
  listLooseParts?(page: PaintedPage): readonly LoosePart[]
}

export interface PageToRead {
  // Elements of the page, as the browser gives them.
  parts: readonly object[]
  width: number
  height: number
  background: string
  // How many pixels the painting has for each one of the page.
  sharpness: number
}

// Only its painter knows what is in it.
export type PaintedPage = object

export type PaintedPages = Record<PageName, PaintedPage | null>

export interface PlacedScenePicture extends ScenePicture {
  // Every scene is written for a button at the right. This turns its drawings
  // around for a button at the left.
  artTransform: string | null
}

export const RESTING_PROMISE: ScenePromise = {
  calm: 0,
  spring: 0,
  springSpeed: 0,
  heavySpring: 0,
  heavySpeed: 0,
  look: { x: -0.4, y: 0.2 },
  clockSeconds: 0,
  isCheering: false,
}

export function drawScene(
  scene: ThemeScene,
  moment: SceneMoment,
): PlacedScenePicture {
  if (scene.isSameFromBothSides || isButtonAtTheLeft(moment) == false) {
    const picture = scene.draw({ ...moment, isMirrored: false })

    return { ...picture, artTransform: null }
  }

  const { width } = moment
  const picture = scene.draw({ ...mirrorMoment(moment), isMirrored: true })

  return {
    ...picture,
    pieces: picture.pieces.map(function mirror(piece) {
      return mirrorPiece(piece, width)
    }),
    squares: picture.squares?.map(function mirrorSquare(square) {
      return { ...square, left: width - square.left - square.size }
    }),
    art: picture.art.map(function mirror(art) {
      return mirrorArt(art, width)
    }),
    artTransform: `translate(${width} 0) scale(-1 1)`,
  }
}

export function findRopeEnd(
  scene: ThemeScene,
  moment: SceneMoment,
): Point | null {
  if (scene.rope == null) {
    return null
  }

  if (isButtonAtTheLeft(moment) == false) {
    return scene.rope.findEnd(moment)
  }

  const ropeEnd = scene.rope.findEnd(mirrorMoment(moment))

  if (ropeEnd == null) {
    return null
  }

  return mirrorPoint(ropeEnd, moment.width)
}

function isButtonAtTheLeft({ button, width }: SceneScreen): boolean {
  return button.x < width / 2
}

function mirrorPoint({ x, y }: Point, width: number): Point {
  return { x: width - x, y }
}

function mirrorMoment(moment: SceneMoment): SceneMoment {
  const { action, button, promise, width } = moment
  const look = { x: -promise.look.x, y: promise.look.y }

  return {
    ...moment,
    button: mirrorPoint(button, width),
    promise: { ...promise, look },
    action: mirrorAction(action, width),
  }
}

function mirrorAction(action: SceneAction, width: number): SceneAction {
  if (action.kind == 'resting' || action.kind == 'pressed') {
    return action
  }

  return { ...action, x: width - action.x }
}

// The shapes are turned around by the art transform, their outline is not.
function mirrorArt(art: SceneArt, width: number): SceneArt {
  if (art.seenInside == null) {
    return art
  }

  const seenInside = art.seenInside.map(function mirrorCorner(corner) {
    return mirrorPoint(corner, width)
  })

  return { ...art, seenInside }
}

function mirrorPiece(piece: PagePiece, width: number): PagePiece {
  const mirrored = { ...piece }

  if (piece.cut != null) {
    mirrored.cut = mirrorCut(piece.cut, width)
  }

  if (piece.board != null) {
    mirrored.board = mirrorBoard(piece.board, width)
  }

  return mirrored
}

function mirrorBoard(board: PageBoard, width: number): PageBoard {
  const mirrored = {
    ...board,
    pin: mirrorPoint(board.pin, width),
    x: -board.x,
    angle: -board.angle,
    turn: -(board.turn ?? 0),
  }

  if (board.edge != null) {
    mirrored.edge = { ...board.edge, x: -board.edge.x }
  }

  return mirrored
}

function mirrorCut(cut: PageCut, width: number): PageCut {
  return {
    ...cut,
    outline: cut.outline.map(function mirrorCorner(corner) {
      return mirrorPoint(corner, width)
    }),
    phoneCut: mirrorPhoneCut(cut.phoneCut, width),
  }
}

function mirrorPhoneCut(cut: PageCut['phoneCut'], width: number) {
  if (cut.kind == 'box') {
    const left = width - cut.box.left - cut.box.width

    return { ...cut, box: { ...cut.box, left } }
  }

  if (cut.kind == 'line') {
    return {
      ...cut,
      through: mirrorPoint(cut.through, width),
      arrow: { x: -cut.arrow.x, y: cut.arrow.y },
    }
  }

  return { ...cut, middle: mirrorPoint(cut.middle, width), turn: -cut.turn }
}

export function drawArtOutline(
  { place, seenInside }: SceneArt,
  picture: ScenePicture,
  size: Pick<SceneScreen, 'width' | 'height'>,
): string | null {
  if (seenInside != null) {
    return drawPolygon(seenInside)
  }

  return drawPageOutline(place, picture, size)
}

// Where the drawings of a page may show: not where the upper page covers them.
// Read with the even-odd rule, the whole screen and an outline in it make a hole.
// The upper page may lie there in several parts that don't touch each other.
// An upper page that moves doesn't cut the drawings.
export function drawPageOutline(
  place: SceneArt['place'],
  { pieces }: ScenePicture,
  { width, height }: Pick<SceneScreen, 'width' | 'height'>,
): string | null {
  const upperPiece = pieces.at(-1)
  const isMoving = pieces.some(function isMovingUpperPart({ page, board }) {
    return page == upperPiece?.page && board != null
  })

  if (place == 'over-both' || isMoving || upperPiece == null) {
    return null
  }

  const isOnUpperPage = place == `on-${upperPiece.page}-page`

  if (upperPiece.cut != null) {
    const outline = pieces
      .filter(function isUpperPart({ page, cut }) {
        return page == upperPiece.page && cut != null
      })
      .map(function drawPart({ cut }) {
        return drawPolygon(cut?.outline ?? [])
      })
      .join('')

    if (isOnUpperPage) {
      return outline
    }

    return `${drawBox({ left: 0, top: 0, width, height })}${outline}`
  }

  if (isOnUpperPage) {
    return null
  }

  return NOWHERE
}

const NOWHERE = 'M0 0Z'
