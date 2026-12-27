import { makePlayable } from './playable-scene'
import { drawRoundButton, SCENE_BUTTON_RADIUS } from './scene-button'
import {
  type Eye,
  type PointInSpace,
  placeEye,
  seePoint,
  toRadians,
} from './scene-depth'
import { drawLine, readShare, readTrack, round } from './scene-motion'
import { drawPoster, type SeeOnSide } from './sign-poster'
import { type Box, drawPolygon, type Point } from './spread-outlines'
import {
  layPages,
  PAGES_ARE_OPEN_AT,
  type PageBoard,
  type PageCut,
  type PagePiece,
  type PlacedSceneMoment,
  type SceneArt,
  type ScenePicture,
  type SceneShape,
} from './theme-scene'

// One post of the sign, with the strip of the screen it fills while it's flat.
interface Post {
  box: Box
  // 0 for the post with the button, 1 for its neighbors.
  stepsFromButton: number
}

// The angle where a side stands on its post. The old page stands at 0, so a post
// that turned by minus this angle shows this side flat.
interface Sides {
  newPage: number
  poster: number
}

interface TurnedPost extends Post {
  angle: number
}

// One side of one post, at the angle it has right now.
interface TurnedSide {
  box: Box
  turn: number
  eye: Eye
}

// What the posts next to it leave free, from left to right.
interface FreeRange {
  start: number
  end: number
}

// Every post more is one more copy of both pages.
export const POST_COUNT = 4

const SCENE_SECONDS = 1.45

const EYE_DISTANCE = 820
const SIDE_ANGLE = 120
const PROMISED_ANGLE = 8
const DARK_BEHIND_POSTS = '#151517'

// From the first post that starts to turn to the last one.
const WAVE_TO_DARK_SECONDS = 0.425
const WAVE_TO_POSTER_SECONDS = 0.15
const WAVE_TO_LIGHT_SECONDS = 0.225

const SIDES_TO_DARK: Sides = { newPage: SIDE_ANGLE, poster: SIDE_ANGLE * 2 }
const SIDES_TO_LIGHT: Sides = { newPage: SIDE_ANGLE * 2, poster: SIDE_ANGLE }

// The light comes from the left, in front of the sign.
const LIGHT_ANGLE = 28

// An old billboard: posts with three sides, the light page, the dark page and a
// sunrise. The way to light passes the sunrise.
export const signScene = makePlayable({
  name: 'sign',
  secondsToDark: SCENE_SECONDS,
  secondsToLight: SCENE_SECONDS,
  secondPress: 'turns-back',
  draw: drawSignScene,
  furtherCopies: { old: POST_COUNT - 1, new: POST_COUNT - 1 },
})

function drawSignScene(moment: PlacedSceneMoment): ScenePicture {
  const { isGettingDark } = moment
  const seconds = readSeconds(moment)
  const eye = placeEye(moment, EYE_DISTANCE)
  let sides = SIDES_TO_LIGHT

  if (isGettingDark) {
    sides = SIDES_TO_DARK
  }

  const posts = listPosts(moment).map(function turnPost(post): TurnedPost {
    return { ...post, angle: findPostAngle(post, seconds, moment) }
  })
  const showsNewPage = posts.every(function hasTurned({ angle }) {
    return angle == -sides.newPage
  })

  const button = drawButtonOnPosts(posts, sides, moment, eye)

  if (seconds < PAGES_ARE_OPEN_AT) {
    const loosePosts = posts.flatMap(function drawLoose(post) {
      return drawLoosePost(post, eye)
    })

    return {
      pieces: layPages('old', { kind: 'whole' }),
      art: layArt([...loosePosts, ...button.onLightPage], button.onDarkPage),
    }
  }

  if (showsNewPage) {
    return {
      pieces: layPages('new', { kind: 'whole' }),
      art: layArt(button.onLightPage, button.onDarkPage),
    }
  }

  const posters = posts.flatMap(function drawPosterOnPost(post) {
    const side = { box: post.box, turn: post.angle + sides.poster, eye }

    return drawPosterSide(side, moment, findFreeRange(post, posts, eye))
  })

  const lightOnPages = posts.flatMap(function drawLight(post) {
    const freeRange = findFreeRange(post, posts, eye)
    const oldSide = { box: post.box, turn: post.angle, eye }
    const newSide = { box: post.box, turn: post.angle + sides.newPage, eye }

    return [
      ...drawLightOnSide(oldSide, freeRange),
      ...drawLightOnSide(newSide, freeRange),
    ]
  })

  return {
    pieces: posts.flatMap(function holdPages(post) {
      return holdBothPages(post, sides, eye)
    }),
    art: layArt(
      [...posters, ...button.onLightPage],
      [...button.onDarkPage, ...lightOnPages],
    ),
    backdrop: { theme: 'dark', color: DARK_BEHIND_POSTS },
  }
}

function layArt(
  inLightColors: SceneShape[],
  inDarkColors: SceneShape[],
): SceneArt[] {
  return [
    { place: 'over-both', theme: 'light', shapes: inLightColors },
    { place: 'over-both', theme: 'dark', shapes: inDarkColors },
  ]
}

function readSeconds({ action }: PlacedSceneMoment): number {
  if (action.kind == 'pressed') {
    return action.time * SCENE_SECONDS
  }

  return 0
}

// From the outside to the middle, because the middle posts lie above. In whole
// pixels, so that two flat posts meet without a gap or a blurred line.
export function listPosts({
  width,
  height,
  button,
}: Pick<PlacedSceneMoment, 'width' | 'height' | 'button'>): Post[] {
  const postWithButton = Math.floor((button.x / width) * POST_COUNT)
  const middlePlace = (POST_COUNT - 1) / 2

  const places = [...Array(POST_COUNT).keys()].sort(
    function compare(first, second) {
      return Math.abs(second - middlePlace) - Math.abs(first - middlePlace)
    },
  )

  return places.map(function placePost(place) {
    const left = Math.round((width * place) / POST_COUNT)
    const right = Math.round((width * (place + 1)) / POST_COUNT)

    return {
      box: { left, top: 0, width: right - left, height },
      stepsFromButton: Math.abs(place - postWithButton),
    }
  })
}

function findPostAngle(
  { stepsFromButton }: Post,
  seconds: number,
  { isGettingDark, promise }: PlacedSceneMoment,
): number {
  const share = stepsFromButton / (POST_COUNT - 1)
  let promised = 0

  if (stepsFromButton == 0) {
    const stillPromised = 1 - readShare(seconds, 0, 0.2)

    promised = PROMISED_ANGLE * promise.calm * stillPromised
  }

  if (isGettingDark) {
    const start = 0.02 + share * WAVE_TO_DARK_SECONDS

    return 0 - turnToNextSide(seconds, start, 0.42) - promised
  }

  // The second wave runs back and ends at the button.
  const startToPoster = 0.02 + share * WAVE_TO_POSTER_SECONDS
  const startToLight = 0.56 + (1 - share) * WAVE_TO_LIGHT_SECONDS
  const toPoster = turnToNextSide(seconds, startToPoster, 0.28)
  const toLight = turnToNextSide(seconds, startToLight, 0.3)

  return 0 - toPoster - toLight - promised
}

// Takes a small swing back, turns, goes too far and settles.
function turnToNextSide(
  seconds: number,
  start: number,
  length: number,
): number {
  const arrival = start + length

  return readTrack(
    [
      [start, 0],
      [start + length * 0.2, -7],
      [arrival, SIDE_ANGLE + 6],
      [arrival + 0.11, SIDE_ANGLE - 3],
      [arrival + 0.22, SIDE_ANGLE + 0.8],
      [arrival + 0.32, SIDE_ANGLE],
    ],
    seconds,
  )
}

function holdBothPages(
  { box, angle }: TurnedPost,
  sides: Sides,
  eye: Eye,
): PagePiece[] {
  return [
    holdPage('old', { box, turn: angle, eye }),
    holdPage('new', { box, turn: angle + sides.newPage, eye }),
  ]
}

// A flat side is the page itself: no board, so the text can't change when the
// post stops. A side that looks away stays in the list, but cut down to nothing,
// so no time is lost on drawing it.
function holdPage(page: PagePiece['page'], side: TurnedSide): PagePiece {
  const { box, turn } = side

  if (isSeen(side) == false) {
    return { page, cut: cutStrip({ ...box, width: 0 }) }
  }

  if (turn == 0) {
    return { page, cut: cutStrip(box) }
  }

  return { page, cut: cutStrip(box), board: turnBoard(side) }
}

function cutStrip(box: Box): PageCut {
  const right = box.left + box.width

  return {
    kind: 'cut',
    outline: [
      { x: box.left, y: 0 },
      { x: right, y: 0 },
      { x: right, y: box.height },
      { x: box.left, y: box.height },
    ],
    phoneCut: { kind: 'box', box },
  }
}

// A post with three equal sides: how far each side stands from its middle.
function measureToSide(box: Box): number {
  return box.width / (2 * Math.sqrt(3))
}

// All posts are seen by one eye in the middle of the screen, so every board has
// its pin there. That pin isn't on the post, so the way around it is added.
function turnBoard({ box, turn, eye }: TurnedSide): PageBoard {
  const toSide = measureToSide(box)
  const fromEye = box.left + box.width / 2 - eye.x
  const radians = toRadians(turn)

  return {
    kind: 'board',
    pin: { x: eye.x, y: eye.y },
    x: fromEye - fromEye * Math.cos(radians),
    y: 0,
    angle: 0,
    lean: 0,
    turn,
    depth: toSide - fromEye * Math.sin(radians),
    faceDepth: toSide,
    viewingDistance: eye.distance,
  }
}

// Where a place of the page is seen while its post turns.
export function seeOnSide(
  { box, turn, eye }: TurnedSide,
  { x, y }: Point,
): Point {
  if (turn == 0) {
    return { x, y }
  }

  const toSide = measureToSide(box)
  const middle = box.left + box.width / 2
  const fromMiddle = x - middle
  const radians = toRadians(turn)

  const point: PointInSpace = {
    x: middle + fromMiddle * Math.cos(radians) + toSide * Math.sin(radians),
    y,
    z: toSide * Math.cos(radians) - toSide - fromMiddle * Math.sin(radians),
  }

  return seePoint(eye, point)
}

function seeSideRange(side: TurnedSide): FreeRange {
  const { left, width } = side.box
  const start = seeOnSide(side, { x: left, y: side.eye.y })
  const end = seeOnSide(side, { x: left + width, y: side.eye.y })

  return { start: start.x, end: end.x }
}

function isSeen(side: TurnedSide): boolean {
  const { start, end } = seeSideRange(side)

  return end > start
}

// While they turn, the corners of two posts reach over each other. The post
// nearer to the middle lies above, just like its pages.
function findFreeRange(
  post: TurnedPost,
  posts: TurnedPost[],
  eye: Eye,
): FreeRange {
  const postsAbove = posts.slice(posts.indexOf(post) + 1)
  const free: FreeRange = { start: 0, end: eye.x * 2 + 1 }

  for (const above of postsAbove) {
    const covered = findCoveredRange(above, eye)

    if (above.box.left < post.box.left) {
      free.start = Math.max(free.start, covered.end)
    } else {
      free.end = Math.min(free.end, covered.start)
    }
  }

  return free
}

function findCoveredRange({ box, angle }: TurnedPost, eye: Eye): FreeRange {
  const covered = { start: Infinity, end: -Infinity }

  for (const stands of [0, SIDE_ANGLE, SIDE_ANGLE * 2]) {
    const side = seeSideRange({ box, turn: angle + stands, eye })

    if (side.end > side.start) {
      covered.start = Math.min(covered.start, side.start)
      covered.end = Math.max(covered.end, side.end)
    }
  }

  return covered
}

// The part of the screen where drawings on this side may show.
function cutToSide(side: TurnedSide, free: FreeRange): Box {
  const seen = seeSideRange(side)
  const start = Math.max(seen.start, free.start)
  const end = Math.min(seen.end, free.end)

  return {
    left: round(start),
    top: 0,
    width: round(Math.max(end - start, 0)),
    height: side.box.height,
  }
}

function drawPosterSide(
  side: TurnedSide,
  { width, height }: PlacedSceneMoment,
  free: FreeRange,
): SceneShape[] {
  if (isSeen(side) == false) {
    return []
  }

  const seeOnPoster: SeeOnSide = function seeOnPoster(point) {
    return seeOnSide(side, point)
  }
  const clip = cutToSide(side, free)
  const shapes = drawPoster({ width, height, box: side.box, seeOnPoster })

  return [
    ...shapes.map(function cutToPost(shape) {
      return { ...shape, clip }
    }),
    ...drawLightOnSide(side, free),
  ]
}

function drawWholeSide(side: TurnedSide): string {
  const { left, width, height } = side.box

  const corners = [
    { x: left, y: 0 },
    { x: left + width, y: 0 },
    { x: left + width, y: height },
    { x: left, y: height },
  ]

  return drawPolygon(
    corners.map(function seeCorner(corner) {
      return seeOnSide(side, corner)
    }),
  )
}

// 1 for a flat side, more for one that turns towards the light.
function readLight(turn: number): number {
  return (
    Math.cos(toRadians(turn + LIGHT_ANGLE)) / Math.cos(toRadians(LIGHT_ANGLE))
  )
}

// One see-through layer over the side: white in the light, black in the shade. It's
// much faster than changing the brightness of a whole page.
function drawLightOnSide(side: TurnedSide, free: FreeRange): SceneShape[] {
  const light = readLight(side.turn)
  let fill: SceneShape['fill'] = '#ffffff'
  let opacity = round((light - 1) * 0.9)

  if (light < 1) {
    fill = '#000000'
    opacity = round((1 - Math.max(light, 0)) * 0.62)
  }

  if (opacity == 0 || isSeen(side) == false) {
    return []
  }

  return [
    {
      path: drawWholeSide(side),
      fill,
      opacity,
      clip: cutToSide(side, free),
    },
  ]
}

// While the pages themselves can't turn yet, the loose post shows the dark that
// opens beside it, its light and the edge that comes forward.
function drawLoosePost(post: TurnedPost, eye: Eye): SceneShape[] {
  if (post.angle == 0) {
    return []
  }

  const { box, angle } = post
  const side = { box, turn: angle, eye }
  const { start, end } = seeSideRange(side)
  const right = box.left + box.width
  let edgeInFront = start

  if (angle > 0) {
    edgeInFront = end
  }

  const seam = drawLine([
    { x: edgeInFront, y: 0 },
    { x: edgeInFront, y: box.height },
  ])

  return [
    ...drawLightOnSide(side, { start: box.left, end: right }),
    { path: seam, stroke: '#000000', strokeWidth: 7, opacity: 0.05 },
    { path: seam, stroke: '#000000', strokeWidth: 3, opacity: 0.1 },
    { path: seam, stroke: '#000000', strokeWidth: 1, opacity: 0.35 },
    drawDarkGap(box, box.left, Math.max(start, box.left)),
    drawDarkGap(box, Math.min(end, right), right),
  ]
}

function drawDarkGap({ height }: Box, start: number, end: number): SceneShape {
  return {
    path: drawPolygon([
      { x: start, y: 0 },
      { x: end, y: 0 },
      { x: end, y: height },
      { x: start, y: height },
    ]),
    fill: DARK_BEHIND_POSTS,
  }
}

// The button is painted on the pages, so it turns with them. It may stand on two
// posts, and then each post carries its own part.
function drawButtonOnPosts(
  posts: TurnedPost[],
  sides: Sides,
  moment: PlacedSceneMoment,
  eye: Eye,
): { onLightPage: SceneShape[]; onDarkPage: SceneShape[] } {
  const { button, isGettingDark } = moment
  const reach = SCENE_BUTTON_RADIUS * 1.2

  const postsWithButton = posts.filter(function carriesButton({ box }) {
    const right = box.left + box.width

    return button.x + reach > box.left && button.x - reach < right
  })

  function drawOnSides(stands: number, isDarkPage: boolean): SceneShape[] {
    return postsWithButton.flatMap(function drawOnPost(post) {
      const side = { box: post.box, turn: post.angle + stands, eye }

      if (isSeen(side) == false) {
        return []
      }

      const free = findFreeRange(post, posts, eye)

      return drawButtonOnSide(side, cutToSide(side, free), isDarkPage, moment)
    })
  }

  if (isGettingDark) {
    return {
      onLightPage: drawOnSides(0, false),
      onDarkPage: drawOnSides(sides.newPage, true),
    }
  }

  return {
    onLightPage: drawOnSides(sides.newPage, false),
    onDarkPage: drawOnSides(0, true),
  }
}

function drawButtonOnSide(
  side: TurnedSide,
  clip: Box,
  isDarkPage: boolean,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const { button, isMirrored } = moment
  const seconds = readSeconds(moment)
  const pressing = readShare(seconds, 0, 0.16)
  const pressed = 1 - 0.12 * Math.sin(pressing * Math.PI)

  const shapes = drawRoundButton({
    place: { x: 0, y: 0 },
    turned: Number(isDarkPage),
    isMirrored,
    wide: pressed,
    high: pressed,
  })
  const lyingOnSide = writeMatrixOnSide(side, button)

  return shapes.map(function layOnSide(shape) {
    const laid = { ...shape, transform: `${lyingOnSide} ${shape.transform}` }

    if (side.turn == 0 && isWholeButtonIn(side.box, button)) {
      return laid
    }

    return { ...laid, clip }
  })
}

function isWholeButtonIn({ left, width }: Box, button: Point): boolean {
  const reach = SCENE_BUTTON_RADIUS * 1.2

  return button.x - reach > left && button.x + reach < left + width
}

// Over the small width of a button, the turned side is as good as a slanted one.
function writeMatrixOnSide(side: TurnedSide, place: Point): string {
  const middle = seeOnSide(side, place)
  const across = seeOnSide(side, { x: place.x + 1, y: place.y })
  const down = seeOnSide(side, { x: place.x, y: place.y + 1 })

  const slants = [
    across.x - middle.x,
    across.y - middle.y,
    down.x - middle.x,
    down.y - middle.y,
  ]

  return `matrix(${slants.map(writeSlant).join(' ')} ${round(middle.x)} ${round(middle.y)})`
}

function writeSlant(slant: number): string {
  return slant.toFixed(4)
}
