import { keepBetween } from '../device/keep-between'
import {
  drawCreases,
  drawMovingHalf,
  drawRestingPile,
  drawShadowOnPage,
  drawSmallLetter,
  type FoldedSheet,
  findMovingHalf,
  findRestingHalf,
  isBackOfMovingHalfSeen,
  type PaperView,
  PILE_THICKNESS,
  readPaperLight,
  type SmallLetter,
} from './letter-paper'
import { makePlayable } from './playable-scene'
import { drawRoundButton, SCENE_BUTTON_RADIUS } from './scene-button'
import { placeEye } from './scene-depth'
import {
  drawLine,
  mix,
  mixPoints,
  readShare,
  round,
  settle,
  shake,
  slowDown,
  smoothen,
} from './scene-motion'
import { type Box, drawPolygon, drawRoundedBox } from './spread-outlines'
import {
  layPages,
  PAGES_ARE_OPEN_AT,
  type PageCut,
  type PageName,
  type PagePiece,
  type PlacedSceneMoment,
  type ScenePicture,
  type SceneScreen,
  type SceneShape,
} from './theme-scene/theme-scene'

interface Fold {
  goes: FoldedSheet['goes']
  start: number
  end: number
}

// One fold with the part of the sheet it folds. Only the first fold still shows
// the page; everything after it's the back of the paper.
interface PlannedFold extends Fold {
  resting: Box
  moving: Box
  layers: number
}

interface ButtonFace {
  squeezed: number
  slotOpen: number
  turned: number
  signScale: number
  rotation: number
  // 0 while it lies on the light page, 1 on the dark one.
  darkShare: number
}

const SCENE_SECONDS = 1.85

const FIRST_SHADE = 0.04
const EYE_DISTANCE = 1150

const FOLDS_TO_DARK: readonly Fold[] = [
  { goes: 'up', start: PAGES_ARE_OPEN_AT, end: 0.38 },
  { goes: 'right', start: 0.38, end: 0.54 },
  { goes: 'up', start: 0.54, end: 0.69 },
  { goes: 'right', start: 0.69, end: 0.82 },
  { goes: 'up', start: 0.82, end: 0.93 },
  { goes: 'right', start: 0.93, end: 1.03 },
]
const FOLDED_AT = 1.03
const POSTED_AT = 1.32

// The same folds, but the last one opens first.
const FOLDS_TO_LIGHT: readonly Fold[] = [
  { goes: 'up', start: 0.68, end: 0.93 },
  { goes: 'right', start: 0.53, end: 0.68 },
  { goes: 'up', start: 0.42, end: 0.53 },
  { goes: 'right', start: 0.33, end: 0.42 },
  { goes: 'up', start: 0.26, end: 0.33 },
  { goes: 'right', start: 0.2, end: 0.26 },
]
const FLOWN_OUT_AT = 0.2
const LANDED_AT = 0.93
const CREASES_GONE_AT = 1.55

export const SLOT_REACH = 14
const LETTER_WIDTH = 22
const LONGEST_LETTER = 50

// The light page folds itself up like a letter and slips into a slot in the
// button. Later the letter jumps out, opens and lies flat again.
export const letterScene = makePlayable({
  name: 'letter',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  draw: drawLetterScene,
  furtherCopies: { old: 1, new: 1 },
})

function drawLetterScene(moment: PlacedSceneMoment): ScenePicture {
  if (moment.isGettingDark) {
    return drawFoldingUp(readSeconds(moment), moment)
  }

  return drawOpening(readSeconds(moment), moment)
}

function readSeconds({ action }: PlacedSceneMoment): number {
  if (action.kind == 'pressed') {
    return action.time * SCENE_SECONDS
  }

  return 0
}

function drawFoldingUp(
  seconds: number,
  moment: PlacedSceneMoment,
): ScenePicture {
  const view = placeView(moment)
  const foldsOfPage = planFolds(FOLDS_TO_DARK, view)
  const sunShown =
    (1 - smoothen(readShare(seconds, 0.6, 0.8))) *
    (1 - 0.12 * moment.promise.calm)
  const slotOpening = smoothen(readShare(seconds, 0.6, 0.8))
  const slotClosing = readShare(seconds, POSTED_AT + 0.02, POSTED_AT + 0.16)

  const face: ButtonFace = {
    squeezed: shake({
      secondsSince: seconds - POSTED_AT + 0.08,
      calming: 8,
      swingsPerSecond: 2.8,
    }),
    slotOpen: slotOpening * (1 - smoothen(slotClosing)),
    turned: 0,
    signScale: sunShown,
    rotation: 0,
    darkShare: readTimeAtButton(foldsOfPage, seconds, moment, view),
  }

  if (seconds > POSTED_AT + 0.04) {
    const moon = settle({
      secondsSince: seconds - POSTED_AT - 0.04,
      calming: 9,
      swingsPerSecond: 1.7,
    })

    face.turned = 1
    face.signScale = moon
    face.rotation = -50 * (1 - moon)
  }

  if (seconds >= FOLDED_AT) {
    const posted = readShare(seconds, FOLDED_AT, POSTED_AT)

    return drawLetterOutside(posted, 'new', face, moment)
  }

  const fold = foldsOfPage.findLast(function hasStarted({ start }) {
    return seconds > start
  })

  if (fold == null) {
    const pressedIn = slowDown(readShare(seconds, 0, PAGES_ARE_OPEN_AT))
    const strength = Math.max(moment.promise.calm, pressedIn)
    const firstCrease = drawFirstCrease(strength, moment, view)

    return {
      pieces: layPages('old', { kind: 'whole' }),
      art: drawPaperAndButton(firstCrease, face, moment),
    }
  }

  const folding = readShare(seconds, fold.start, fold.end)
  const falling = mix(smoothen(folding), folding ** 2, 0.45)
  const sheet: FoldedSheet = { ...fold, angle: 180 * falling }

  return drawSheet({ sheet, printedPage: 'old', creases: 0, face }, moment)
}

function drawOpening(seconds: number, moment: PlacedSceneMoment): ScenePicture {
  const view = placeView(moment)
  const foldsOfPage = planFolds(FOLDS_TO_LIGHT, view)
  const slotOpening = slowDown(readShare(seconds, 0, 0.06))
  const slotOpen = Math.max(moment.promise.calm, slotOpening)
  const slotClosing = smoothen(readShare(seconds, 0.3, 0.46))

  const face: ButtonFace = {
    squeezed: -shake({
      secondsSince: seconds,
      calming: 9,
      swingsPerSecond: 3,
    }),
    slotOpen: slotOpen * (1 - slotClosing),
    turned: 1,
    signScale: 1 - slotOpen,
    rotation: 0,
    darkShare: 1 - readTimeAtButton(foldsOfPage, seconds, moment, view),
  }

  if (seconds > 0.3) {
    const sun = settle({
      secondsSince: seconds - 0.3,
      calming: 8,
      swingsPerSecond: 1.7,
    })

    face.turned = 0
    face.signScale = sun
    face.rotation = 60 * (1 - sun)
  }

  const isLetterInside = seconds == 0 && moment.promise.calm == 0

  if (isLetterInside) {
    return {
      pieces: layPages('old', { kind: 'whole' }),
      art: drawPaperAndButton([], face, moment),
    }
  }

  if (seconds < FLOWN_OUT_AT) {
    const flownOut = slowDown(readShare(seconds, 0, FLOWN_OUT_AT)) ** 1.2
    const lookingOut = 0.13 * moment.promise.calm
    const posted = (1 - lookingOut) * (1 - flownOut)

    return drawLetterOutside(posted, 'old', face, moment)
  }

  if (seconds >= CREASES_GONE_AT) {
    return {
      pieces: layPages('new', { kind: 'whole' }),
      art: drawPaperAndButton([], face, moment),
    }
  }

  const [firstFold] = foldsOfPage
  const fold =
    foldsOfPage.find(function hasStarted({ start }) {
      return seconds >= start
    }) ?? firstFold

  if (fold == null) {
    throw new Error('A letter needs at least one fold')
  }

  const creasesLeft = 1 - readShare(seconds, 1.05, CREASES_GONE_AT)
  const sheet: FoldedSheet = { ...fold, angle: readOpeningAngle(fold, seconds) }

  return drawSheet(
    { sheet, printedPage: 'new', creases: smoothen(creasesLeft), face },
    moment,
  )
}

// The last half falls down, and jumps up twice before it lies flat.
function readOpeningAngle(fold: PlannedFold, seconds: number): number {
  const opening = readShare(seconds, fold.start, fold.end)

  if (fold.layers > 1) {
    return 180 * (1 - mix(smoothen(opening), opening, 0.4))
  }

  if (opening < 1) {
    return 180 * (1 - mix(opening, opening ** 2, 0.75))
  }

  const firstJump = readShare(seconds, LANDED_AT, LANDED_AT + 0.2)
  const secondJump = readShare(seconds, LANDED_AT + 0.2, LANDED_AT + 0.31)

  return (
    13 * 4 * firstJump * (1 - firstJump) +
    3.5 * 4 * secondJump * (1 - secondJump)
  )
}

// The sheet folds towards the button: into the upper corner, or the lower one.
function placeView(moment: PlacedSceneMoment): PaperView {
  const eye = placeEye(moment, EYE_DISTANCE)

  return { eye, isUpsideDown: moment.button.y > eye.y }
}

// Its middle is a whole pixel, so the two halves of the page meet exactly there.
function planFolds(folds: readonly Fold[], { eye }: PaperView): PlannedFold[] {
  let pile: Box = { left: 0, top: 0, width: eye.x * 2, height: eye.y * 2 }
  let layers = 1

  return folds.map(function plan(fold) {
    const planned: PlannedFold = {
      ...fold,
      resting: findRestingHalf(pile, fold.goes),
      moving: findMovingHalf(pile, fold.goes),
      layers,
    }

    pile = planned.resting
    layers *= 2

    return planned
  })
}

// From 0 to 1 while the paper leaves the button, or comes to lie under it.
function readTimeAtButton(
  folds: PlannedFold[],
  seconds: number,
  { button, isGettingDark }: PlacedSceneMoment,
  view: PaperView,
): number {
  const place = seePlaceOnSheet(button, view)
  let letterAtButton = { start: FLOWN_OUT_AT - 0.08, end: FLOWN_OUT_AT }

  if (isGettingDark) {
    letterAtButton = { start: FOLDED_AT, end: FOLDED_AT + 0.08 }
  }

  const foldAtButton = folds.find(function movesAtButton({ moving }) {
    return isInBox(place, moving)
  })

  // Right in the corner, only the small letter itself leaves the button free.
  const { start, end } = foldAtButton ?? letterAtButton

  return smoothen(readShare(seconds, start, end))
}

function seePlaceOnSheet(
  { x, y }: SceneScreen['button'],
  { eye, isUpsideDown }: PaperView,
) {
  if (isUpsideDown) {
    return { x, y: eye.y * 2 - y }
  }

  return { x, y }
}

function isInBox({ x, y }: SceneScreen['button'], box: Box): boolean {
  const isBeside = x < box.left || x > box.left + box.width
  const isAboveOrBelow = y < box.top || y > box.top + box.height

  return isBeside == false && isAboveOrBelow == false
}

interface DrawnSheet {
  sheet: FoldedSheet
  // The page on the front of the paper.
  printedPage: PageName
  creases: number
  face: ButtonFace
}

function drawSheet(
  { sheet, printedPage, creases, face }: DrawnSheet,
  moment: PlacedSceneMoment,
): ScenePicture {
  const view = placeView(moment)
  const { eye } = view
  const whole = { left: 0, top: 0, width: eye.x * 2, height: eye.y * 2 }
  const movingHalf = drawMovingHalf(sheet, view)
  const { onRestingHalf, onMovingHalf } = drawCreases({
    sheet,
    whole,
    view,
    strength: creases,
  })

  if (sheet.layers > 1) {
    const paper = [
      ...drawRestingPile(sheet, view),
      ...onRestingHalf,
      ...movingHalf,
      ...onMovingHalf,
    ]

    return {
      pieces: [{ page: pickPageBelow(printedPage) }],
      art: drawPaperAndButton(paper, face, moment),
    }
  }

  // A sheet that lies flat is the page itself, so its text can't change any more.
  if (sheet.angle == 0) {
    return {
      pieces: layPages(printedPage, { kind: 'whole' }),
      art: drawPaperAndButton(
        [...onRestingHalf, ...onMovingHalf],
        face,
        moment,
      ),
    }
  }

  const paper = [...drawShadowOnPage(sheet, view), ...onRestingHalf]

  if (isBackOfMovingHalfSeen(sheet, view)) {
    paper.push(...movingHalf)
  }

  paper.push(...onMovingHalf)

  return {
    pieces: [
      { page: pickPageBelow(printedPage) },
      ...holdPrintedHalves(sheet, printedPage, view, moment),
    ],
    art: drawPaperAndButton(paper, face, moment),
  }
}

function pickPageBelow(printedPage: PageName): PageName {
  if (printedPage == 'old') {
    return 'new'
  }

  return 'old'
}

// The first fold: one half of the page lies still, the other one turns around the
// line between them.
function holdPrintedHalves(
  sheet: FoldedSheet,
  page: PageName,
  view: PaperView,
  { width, height }: PlacedSceneMoment,
): PagePiece[] {
  const { eye, isUpsideDown } = view
  const upperHalf = cutBox({ left: 0, top: 0, width, height: eye.y })
  const lowerHalf = cutBox({
    left: 0,
    top: eye.y,
    width,
    height: height - eye.y,
  })
  let restingHalf = upperHalf
  let movingHalf = lowerHalf
  let lean = sheet.angle

  if (isUpsideDown) {
    restingHalf = lowerHalf
    movingHalf = upperHalf
    lean = -sheet.angle
  }

  const light = readPaperLight(sheet.goes, sheet.angle, false)
  let shade = 0.7 * (1 - Math.min(light, 1))

  // The shade that came with the first crease stays until this one is stronger.
  if (page == 'old') {
    shade = Math.max(shade, FIRST_SHADE)
  }

  return [
    { page, cut: restingHalf },
    {
      page,
      cut: movingHalf,
      board: {
        kind: 'board',
        pin: { x: eye.x, y: eye.y },
        x: 0,
        y: 0,
        angle: 0,
        lean,
        viewingDistance: eye.distance,
      },
      shade,
    },
  ]
}

function cutBox(box: Box): PageCut {
  const { left, top, width, height } = box

  return {
    kind: 'cut',
    outline: [
      { x: left, y: top },
      { x: left + width, y: top },
      { x: left + width, y: top + height },
      { x: left, y: top + height },
    ],
    phoneCut: { kind: 'box', box },
  }
}

function drawLetterOutside(
  posted: number,
  pageBelow: PageName,
  face: ButtonFace,
  moment: PlacedSceneMoment,
): ScenePicture {
  const isInside = posted >= 1
  let letter: SceneShape[] = []

  if (isInside == false) {
    letter = drawSmallLetter(findLetter(posted, moment))
  }

  return {
    pieces: layPages(pageBelow, { kind: 'whole' }),
    art: [
      ...drawPaperAndButton([], face, moment),
      { place: `on-${pageBelow}-page`, theme: 'light', shapes: letter },
    ],
  }
}

// On its way from the corner (0) into the slot (1).
export function findLetter(
  posted: number,
  moment: PlacedSceneMoment,
): SmallLetter {
  const { button } = moment
  const { eye, isUpsideDown } = placeView(moment)
  const size = { width: eye.x / 4, height: eye.y / 4 }
  const corner = { x: eye.x * 2 - size.width / 2, y: size.height / 2 }
  let edgeDown = 1

  if (isUpsideDown) {
    corner.y = eye.y * 2 - corner.y
    edgeDown = -1
  }

  const flying = smoothen(readShare(posted, 0, 0.55))
  const sinking = readShare(posted, 0.55, 1) ** 1.6
  const hop = Math.sin(readShare(posted, 0, 0.55) * Math.PI)

  const longSide = Math.max(size.width, size.height)
  const shortSide = Math.min(size.width, size.height)
  const letterLength = Math.min(
    (LETTER_WIDTH * longSide) / shortSide,
    LONGEST_LETTER,
  )
  const letterSize = { width: LETTER_WIDTH, height: letterLength }
  let turn = 0

  // A wide letter turns on its way, because the slot takes the short side.
  if (size.width > size.height) {
    letterSize.width = letterLength
    letterSize.height = LETTER_WIDTH
    turn = -90
  }

  const aboveSlot = { x: button.x, y: button.y - letterLength / 2 }
  const middle = mixPoints(corner, aboveSlot, flying)
  let hiddenBelow = null

  if (posted > 0.55) {
    hiddenBelow = button.y
  }

  return {
    middle: {
      x: middle.x - 5 * hop,
      y: middle.y - 8 * hop + (letterLength + 4) * sinking,
    },
    width: mix(size.width, letterSize.width, flying),
    height: mix(size.height, letterSize.height, flying),
    tilt: turn * flying - 11 * hop,
    above: 12 * hop,
    thickness: mix(PILE_THICKNESS, 1.4, flying),
    edgeDown: mix(edgeDown, 1, flying),
    hiddenBelow,
  }
}

// While somebody points, and just after the press, the page itself can't move. A
// crease and a soft shade show where it's about to fold.
function drawFirstCrease(
  strength: number,
  { width, height }: PlacedSceneMoment,
  { eye, isUpsideDown }: PaperView,
): SceneShape[] {
  if (strength < 0.01) {
    return []
  }

  let top = eye.y
  let bottom = height

  if (isUpsideDown) {
    top = 0
    bottom = eye.y
  }

  const crease = drawLine([
    { x: 0, y: eye.y },
    { x: width, y: eye.y },
  ])

  return [
    {
      path: drawPolygon([
        { x: 0, y: top },
        { x: width, y: top },
        { x: width, y: bottom },
        { x: 0, y: bottom },
      ]),
      fill: '#000000',
      opacity: round(strength * FIRST_SHADE),
    },
    {
      path: crease,
      stroke: '#000000',
      strokeWidth: 6,
      opacity: round(strength * 0.05),
    },
    {
      path: crease,
      stroke: '#000000',
      strokeWidth: 1,
      opacity: round(strength * 0.22),
    },
  ]
}
// The paper is the back of the light page, so it always has the light colors.
function drawPaperAndButton(
  paper: SceneShape[],
  face: ButtonFace,
  { button, isMirrored }: PlacedSceneMoment,
): ScenePicture['art'] {
  const { darkShare, squeezed, slotOpen } = face
  const wide = 1 + 0.16 * squeezed
  const high = 1 - 0.18 * squeezed

  const drawnButton = [
    ...drawRoundButton({
      place: button,
      isMirrored,
      wide,
      high,
      turned: face.turned,
      rotation: face.rotation,
      signScale: face.signScale,
    }),
    ...drawSlot(slotOpen, { button, wide, high }),
  ]
  const darkButton = drawnButton.map(function fadeIn(shape) {
    return { ...shape, opacity: round(darkShare) }
  })

  if (darkShare >= 1) {
    return [
      { place: 'over-both', theme: 'light', shapes: paper },
      { place: 'over-both', theme: 'dark', shapes: drawnButton },
    ]
  }

  if (darkShare <= 0) {
    return [
      {
        place: 'over-both',
        theme: 'light',
        shapes: [...paper, ...drawnButton],
      },
    ]
  }

  return [
    {
      place: 'over-both',
      theme: 'light',
      shapes: [...paper, ...drawnButton],
    },
    { place: 'over-both', theme: 'dark', shapes: darkButton },
  ]
}

function drawSlot(
  open: number,
  {
    button,
    wide,
    high,
  }: { button: SceneScreen['button']; wide: number; high: number },
): SceneShape[] {
  if (open < 0.04) {
    return []
  }

  const reach = SLOT_REACH * open * wide
  const gap = keepBetween(2.4 * open * high, 0.2, 4)
  const middleY = button.y + SCENE_BUTTON_RADIUS * (1 - high)

  return [
    {
      path: drawRoundedBox({
        left: button.x - reach,
        top: middleY - gap,
        width: reach * 2,
        height: gap * 2,
        corner: gap,
      }),
      fill: '#09090b',
      stroke: 'ink',
      strokeWidth: 1.5,
    },
  ]
}
