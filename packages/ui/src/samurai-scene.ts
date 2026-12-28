import { drawRibbon } from './flying-ribbon'
import { makePlayable } from './playable-scene'
import {
  type Cut,
  dropPiece,
  findCutsToDark,
  findCutsToLight,
  isInside,
  listDoors,
  listFallingPieces,
  openDoor,
} from './samurai-cuts'
import {
  BAND_COLOR,
  drawSamurai,
  findSwordHand,
  type Samurai,
} from './samurai-figure'
import {
  findStage,
  pickSamuraiStory,
  placeSamurai,
  type SamuraiStory,
  STORY_TO_DARK,
  STORY_TO_LIGHT,
} from './samurai-story'
import { drawRoundButton, SCENE_BUTTON_RADIUS } from './scene-button'
import {
  clamp,
  drawLine,
  drawOval,
  mix,
  mixPoints,
  moveAlongAngle,
  readShare,
  round,
  settle,
  shake,
  slowDown,
  writePoint,
} from './scene-motion'
import { drawPolygon, type Point } from './spread-outlines'
import {
  layPages,
  type PagePiece,
  type PlacedSceneMoment,
  type SceneArt,
  type ScenePicture,
  type SceneShape,
} from './theme-scene'

// A skeleton with a headband cuts the page. Nothing happens, a thin line of light
// runs along the cuts, and only then the page comes apart.
export const samuraiScene = makePlayable({
  name: 'samurai',
  secondsToDark: STORY_TO_DARK.end,
  secondsToLight: STORY_TO_LIGHT.end,
  secondPress: 'turns-back',
  draw: drawSamuraiScene,
  furtherCopies: { old: 3, new: 0 },
})

const LINE = 1.5
const LIGHT_RUNS_AT = 1.1
const LIGHT_RUNS_SECONDS = 0.15

function drawSamuraiScene(moment: PlacedSceneMoment): ScenePicture {
  const story = pickSamuraiStory(moment.isGettingDark)
  const seconds = readSeconds(moment, story)
  const samurai = placeSamurai(seconds, story, moment)
  const button = drawButton(seconds, story, moment)

  const cuts: SceneArt = {
    place: 'over-both',
    theme: pickOldTheme(moment),
    shapes: [
      ...drawLightInCuts(seconds, moment),
      ...drawStrikes(seconds, story, moment),
    ],
  }
  const figure: SceneArt = {
    place: 'over-both',
    theme: 'light',
    shapes: [
      ...drawSamuraiOutside(samurai, seconds, moment),
      ...drawClick(samurai, seconds, story),
      ...drawBandEnds(seconds, moment),
    ],
  }
  const pieces = layCutPage(seconds, story, moment)

  // He comes out from behind the button, and then stands in front of it.
  if (samurai != null && samurai.scale > findStage(moment).scale * 0.6) {
    return { pieces, art: [cuts, ...button, figure] }
  }

  return { pieces, art: [cuts, figure, ...button] }
}

function readSeconds({ action }: PlacedSceneMoment, story: SamuraiStory) {
  if (action.kind == 'pressed') {
    return action.time * story.end
  }

  return 0
}

function pickOldTheme({ isGettingDark }: PlacedSceneMoment) {
  if (isGettingDark) {
    return 'light'
  }

  return 'dark'
}

function pickNewTheme({ isGettingDark }: PlacedSceneMoment) {
  if (isGettingDark) {
    return 'dark'
  }

  return 'light'
}

// The page

function layCutPage(
  seconds: number,
  story: SamuraiStory,
  moment: PlacedSceneMoment,
): PagePiece[] {
  if (moment.isGettingDark) {
    return layFallingPage(seconds, moment)
  }

  if (seconds <= story.click) {
    return layPages('old', { kind: 'whole' })
  }

  const doors = listDoors(moment)
  const areAllOpen = doors.every(function isOpen({ openAt }) {
    return seconds >= openAt
  })

  if (areAllOpen) {
    return layPages('new', { kind: 'whole' })
  }

  return [
    { page: 'new' },
    ...doors.map(function open(door) {
      return openDoor(door, seconds, moment)
    }),
  ]
}

function layFallingPage(
  seconds: number,
  moment: PlacedSceneMoment,
): PagePiece[] {
  const pieces = listFallingPieces(moment)
  const isStillWhole = pieces.every(function isStill({ slidesAt }) {
    return seconds <= slidesAt
  })
  const isAllGone = pieces.every(function isGone({ goneAt }) {
    return seconds >= goneAt
  })

  if (isStillWhole) {
    return layPages('old', { kind: 'whole' })
  }

  if (isAllGone) {
    return layPages('new', { kind: 'whole' })
  }

  return [
    { page: 'new' },
    ...pieces.map(function drop(piece) {
      return dropPiece(piece, seconds, moment)
    }),
  ]
}

function findCuts(moment: PlacedSceneMoment): Cut[] {
  if (moment.isGettingDark) {
    return findCutsToDark(moment)
  }

  return findCutsToLight(moment)
}

// A hair-thin line runs along every cut, with a spark at its tip.
function drawLightInCuts(
  seconds: number,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const { comesApartAt } = pickSamuraiStory(moment.isGettingDark)
  const left = 1 - readShare(seconds, comesApartAt, comesApartAt + 0.08)

  if (seconds <= LIGHT_RUNS_AT || left <= 0) {
    return []
  }

  return findCuts(moment).flatMap(function drawLight({ from, to }, order) {
    const start = LIGHT_RUNS_AT + order * 0.04
    const run = readShare(seconds, start, start + LIGHT_RUNS_SECONDS)

    if (run == 0) {
      return []
    }

    const tip = mixPoints(from, to, run)
    const light: SceneShape = {
      path: drawLine([from, tip]),
      stroke: 'ink',
      strokeWidth: LINE,
      opacity: left,
    }

    if (run == 1) {
      return [light]
    }

    return [light, drawSpark(tip, 11)]
  })
}

// A star with four thin rays.
function drawSpark({ x, y }: Point, size: number): SceneShape {
  const ends = [
    { x, y: y - size },
    { x: x + size, y },
    { x, y: y + size },
    { x: x - size, y },
  ]
  const [top, right, bottom, left] = ends.map(writePoint)
  const middle = writePoint({ x, y })

  return {
    path: `M${top}Q${middle} ${right}Q${middle} ${bottom}Q${middle} ${left}Q${middle} ${top}Z`,
    fill: 'ink',
  }
}

// The strike itself is only a streak that is seen for a blink.
function drawStrikes(
  seconds: number,
  { strikes }: SamuraiStory,
  moment: PlacedSceneMoment,
): SceneShape[] {
  return findCuts(moment).flatMap(function drawStrike({ from, to }, order) {
    const strike = strikes[order]

    if (strike == null || seconds <= strike.start) {
      return []
    }

    const fading = readShare(seconds, strike.end, strike.end + 0.07)

    if (fading == 1) {
      return []
    }

    const reached = slowDown(readShare(seconds, strike.start, strike.end))
    const thickness = Math.min(moment.width, moment.height) * 0.028

    return [
      {
        path: drawStreak(from, mixPoints(from, to, reached), thickness),
        fill: 'ink',
        opacity: 0.9 * (1 - fading),
      },
    ]
  })
}

// Thin at both ends, and thickest a little before the tip.
function drawStreak(from: Point, to: Point, thickness: number): string {
  const length = Math.hypot(to.x - from.x, to.y - from.y) || 1
  const middle = mixPoints(from, to, 0.68)
  const across = {
    x: (-(to.y - from.y) / length) * thickness,
    y: ((to.x - from.x) / length) * thickness,
  }
  const outside = writePoint({ x: middle.x + across.x, y: middle.y + across.y })
  const inside = writePoint(mixPoints(from, to, 0.6))

  return `M${writePoint(from)}Q${outside} ${writePoint(to)}Q${inside} ${writePoint(from)}Z`
}

// The figure

function drawSamuraiOutside(
  samurai: Samurai | null,
  seconds: number,
  moment: PlacedSceneMoment,
): SceneShape[] {
  if (samurai == null) {
    return []
  }

  return [...drawGround(samurai, seconds, moment), ...drawSamurai(samurai)]
}

// A flat shadow, and two short puffs of dust when he lands.
function drawGround(
  { pelvis }: Samurai,
  seconds: number,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const { leap, home } = pickSamuraiStory(moment.isGettingDark)
  const { x, ground, scale } = findStage(moment)
  const landed = readShare(seconds, leap.end - 0.08, leap.end)
  const left = readShare(seconds, home.start, home.start + 0.1)
  const strength = landed * (1 - left)

  if (strength == 0) {
    return []
  }

  const middle = { x: mix(x, pelvis.x, left), y: ground + scale }
  const shadow: SceneShape = {
    path: drawOval(middle, 19 * scale * strength, 2 * scale * strength),
    fill: '#71717a',
    opacity: 0.3 * strength,
  }

  const dust = readShare(seconds, leap.end, leap.end + 0.24)

  if (dust == 0 || dust == 1) {
    return [shadow]
  }

  const puffs = [-1, 1].map(function drawPuff(side): SceneShape {
    const size = (1.4 + 3 * dust) * scale
    const puff = {
      x: x + side * (17 + 9 * slowDown(dust)) * scale,
      y: ground - size * 0.6,
    }

    return {
      path: drawOval(puff, size, size * 0.8),
      fill: 'fill',
      stroke: 'ink',
      strokeWidth: LINE,
      opacity: 1 - dust,
    }
  })

  return [shadow, ...puffs]
}

// Three short lines at the mouth of the sheath when the sword clicks into it.
function drawClick(
  samurai: Samurai | null,
  seconds: number,
  { click }: SamuraiStory,
): SceneShape[] {
  const flash = readShare(seconds, click, click + 0.16)

  if (samurai == null || flash == 0 || flash == 1) {
    return []
  }

  const { scale } = samurai
  const hand = findSwordHand(samurai)
  const lines = [2.1, 2.7, 3.3].map(function drawRay(angle) {
    const start = moveAlongAngle(hand, angle, (9 + 6 * flash) * scale)
    const end = moveAlongAngle(hand, angle, (14 + 6 * flash) * scale)

    return drawLine([start, end])
  })

  return [
    {
      path: lines.join(''),
      stroke: BAND_COLOR,
      strokeWidth: scale,
      opacity: 1 - flash ** 3,
    },
  ]
}

// The button

function readBandShare(seconds: number, { promise }: PlacedSceneMoment) {
  const tiedOn = readShare(seconds, 0, 0.07)
  const takenAlong = readShare(seconds, 0.08, 0.2)

  return Math.max(clamp(promise.spring, 0, 1.2), tiedOn) * (1 - takenAlong)
}

// While he waits, the button already wears the headband.
function drawBandEnds(
  seconds: number,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const share = readBandShare(seconds, moment)

  if (share <= 0.02) {
    return []
  }

  const { button, promise } = moment
  const phase = promise.clockSeconds * 7 + seconds * 20
  const ribbon = {
    knot: { x: button.x - 14, y: button.y - 9 },
    wave: 3.4,
    width: 5,
    color: BAND_COLOR,
    lineWidth: LINE,
  } as const

  return [
    drawRibbon({
      ...ribbon,
      wind: { x: -20 * share, y: 13 * share },
      phase: phase + 1.4,
    }),
    drawRibbon({
      ...ribbon,
      wind: { x: -30 * share, y: 3 * share },
      phase,
    }),
  ]
}

function drawBandOnButton(
  seconds: number,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const share = clamp(readBandShare(seconds, moment), 0, 1)

  if (share <= 0.02) {
    return []
  }

  const { x, y } = moment.button
  const lift = (1 - share) * 6
  const half = SCENE_BUTTON_RADIUS

  const band = drawPolygon([
    { x: x - half * 0.9, y: y - half * 0.44 - lift },
    { x: x - half * 0.74, y: y - half * 0.67 - lift },
    { x: x + half * 0.74, y: y - half * 0.67 - lift },
    { x: x + half * 0.9, y: y - half * 0.44 - lift },
  ])

  return [
    {
      path: band,
      fill: BAND_COLOR,
      stroke: 'ink',
      strokeWidth: LINE,
      opacity: share,
    },
  ]
}

// The button floats above the page. It takes the new theme as soon as the piece
// behind it leaves.
function drawButton(
  seconds: number,
  story: SamuraiStory,
  moment: PlacedSceneMoment,
): SceneArt[] {
  const { button, isGettingDark, isMirrored } = moment
  const changesAt = findChangeAtButton(moment)
  const changed = readShare(seconds, changesAt, changesAt + 0.12)
  const turned = settle({
    secondsSince: seconds - changesAt,
    calming: 9,
    swingsPerSecond: 1.6,
  })
  let moonShare = Math.min(turned, 1)

  if (isGettingDark == false) {
    moonShare = 1 - moonShare
  }

  const pushed = shake({
    secondsSince: seconds,
    calming: 11,
    swingsPerSecond: 3.4,
  })
  const caught = shake({
    secondsSince: seconds - story.home.end + 0.06,
    calming: 16,
    swingsPerSecond: 5,
  })
  const squeezed = (pushed + caught) * readShare(story.end, seconds, story.end)
  const isOver = seconds >= story.end

  const shapes = [
    ...drawRoundButton({
      place: button,
      turned: finish(moonShare, isOver, Number(isGettingDark)),
      isMirrored,
      wide: finish(1 + squeezed * 0.12, isOver, 1),
      high: finish(1 - squeezed * 0.16, isOver, 1),
      rotation: finish((1 - turned) * changed * 40, isOver, 0),
    }),
    ...drawBandOnButton(seconds, moment),
  ]

  if (changed == 0) {
    return [{ place: 'over-both', theme: pickOldTheme(moment), shapes }]
  }

  if (changed == 1) {
    return [{ place: 'over-both', theme: pickNewTheme(moment), shapes }]
  }

  // The new one fades in above the old one, so the button is never empty.
  return [
    { place: 'over-both', theme: pickOldTheme(moment), shapes },
    {
      place: 'over-both',
      theme: pickNewTheme(moment),
      shapes: shapes.map(function fadeIn(shape) {
        return { ...shape, opacity: round(changed) }
      }),
    },
  ]
}

function finish(moving: number, isOver: boolean, resting: number): number {
  if (isOver) {
    return resting
  }

  return moving
}

function findChangeAtButton(moment: PlacedSceneMoment): number {
  const { button, isGettingDark } = moment

  if (isGettingDark) {
    const pieceAtButton = listFallingPieces(moment).findLast(
      function isAtButton({ outline }) {
        return isInside(outline, button)
      },
    )

    return (pieceAtButton?.slidesAt ?? STORY_TO_DARK.click) + 0.14
  }

  const doorAtButton = listDoors(moment).find(function isAtButton({ box }) {
    const isAcross = button.x >= box.left && button.x <= box.left + box.width
    const isDown = button.y >= box.top && button.y <= box.top + box.height

    return isAcross && isDown
  })

  return (doorAtButton?.opensAt ?? STORY_TO_LIGHT.click) + 0.2
}
