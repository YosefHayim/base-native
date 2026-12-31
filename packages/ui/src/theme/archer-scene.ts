import {
  type Archer,
  drawArcher,
  drawHeadband,
  poseArcher,
} from './archer-figure'
import {
  ARCHER_TO_DARK,
  ARCHER_TO_LIGHT,
  type ArcherStory,
  findFlight,
  findStand,
  pickArcherStory,
  placeArcher,
  placeArrowOnBow,
  placeFlyingArrow,
  readFlight,
} from './archer-story'
import {
  type ArrowPlace,
  type BroughtLight,
  type Curve,
  drawArrow,
  drawBurst,
  drawComet,
  drawHalo,
  drawLightBall,
  pickLight,
} from './arrow-light'
import { makePlayable } from './playable-scene'
import {
  drawLine,
  drawOval,
  followCurve,
  mix,
  mixPoints,
  readShare,
  readTrack,
  round,
  shake,
  smoothen,
  toDegrees,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import { findStickJoints } from './stick-figure'
import { drawStoryButton, pickThemes } from './story-button'
import {
  layPages,
  PAGES_ARE_OPEN_AT,
  type PlacedSceneMoment,
  type SceneArt,
  type ScenePicture,
  type SceneShape,
  type UpperPage,
} from './theme-scene/theme-scene'

// Where the new theme is seen: a drop of light around the arrow, later a circle
// that grows out of the button.
interface Glow {
  middle: Point
  radius: number
  // How much longer than wide it is in the air.
  stretched: number
  // In radians on the screen.
  direction: number
}

interface Shot {
  seconds: number
  story: ArcherStory
  light: BroughtLight
  curve: Curve
  moment: PlacedSceneMoment
}

const GLOW_ON_BOW = 8.5
const GLOW_IN_TARGET = 27
const WIDEST_HALO = 64
const OUTLINE_POINTS = 96
const PUSH_OF_ARROW = 16
const CHEST_HEIGHT = 27
const HEADBAND_LAGS = 0.07

// A stickman with a bow appears in the far corner and shoots the button. The
// arrow carries the light of the new theme, and he follows it as light himself.
export const archerScene = makePlayable({
  name: 'archer',
  secondsToDark: ARCHER_TO_DARK.end,
  secondsToLight: ARCHER_TO_LIGHT.end,
  secondPress: 'turns-back',
  draw: drawArcherScene,
})

function drawArcherScene(moment: PlacedSceneMoment): ScenePicture {
  const { isGettingDark, button } = moment
  const { oldTheme, newTheme } = pickThemes(moment)
  const story = pickArcherStory(isGettingDark)
  const seconds = readSeconds(moment, story)
  const curve = findFlight(story, moment)
  const light = pickLight(isGettingDark)
  const shot = { seconds, story, light, curve, moment }

  const pushed = findPushedButton(shot)
  const archer = placeArcher(seconds, story, moment)
  const flyingArrow = placeFlyingArrow(seconds, story, {
    screen: moment,
    curve,
  })
  const glow = findGlow(shot, archer)

  const target: SceneArt = {
    place: 'over-both',
    theme: oldTheme,
    shapes: drawTarget(shot),
  }
  const halo: SceneArt = {
    place: 'on-old-page',
    theme: oldTheme,
    shapes: drawGlowAround(shot, glow),
  }
  const rings: SceneArt = {
    place: 'over-both',
    theme: oldTheme,
    shapes: [...drawEdgeOfLight(shot, glow), ...drawGroundRing(shot)],
  }

  // Drawn on both pages, so he changes his color exactly where the light passes.
  const figure: SceneShape[] = []

  if (archer != null) {
    figure.push(...drawFigure(shot, archer))
  }

  const figures: SceneArt[] = [
    { place: 'on-old-page', theme: oldTheme, shapes: figure },
    { place: 'on-new-page', theme: newTheme, shapes: figure },
  ]

  const storyButton = drawStoryButton(
    {
      seconds,
      changesAt: story.hitsAt,
      signChangesAt: story.home.end - 0.03,
      homeAt: story.home.end - 0.01,
      end: story.end,
    },
    { ...moment, button: pushed },
  )

  const flying: SceneArt = { place: 'over-both', theme: 'light', shapes: [] }

  if (flyingArrow != null) {
    const shift = { x: pushed.x - button.x, y: pushed.y - button.y }
    const tip = {
      x: flyingArrow.tip.x + shift.x,
      y: flyingArrow.tip.y + shift.y,
    }

    flying.shapes = drawArrowInTheAir(shot, { ...flyingArrow, tip })
  }

  flying.shapes.push(...drawJumpingLight(shot))

  return {
    pieces: layPages('new', cutGlow(shot, glow)),
    art: [halo, target, rings, ...figures, ...storyButton, flying],
  }
}

function readSeconds({ action }: PlacedSceneMoment, { end }: ArcherStory) {
  if (action.kind == 'pressed') {
    return action.time * end
  }

  return 0
}

// The arrow pushes the button along its way, and the button swings back.
function findPushedButton({ seconds, story, curve, moment }: Shot): Point {
  const { button } = moment
  const push = shake({
    secondsSince: seconds - story.hitsAt,
    calming: 8,
    swingsPerSecond: 3.6,
  })
  const direction = Math.atan2(
    curve.to.y - curve.bend.y,
    curve.to.x - curve.bend.x,
  )

  return {
    x: button.x + Math.cos(direction) * push * PUSH_OF_ARROW,
    y: button.y + Math.sin(direction) * push * PUSH_OF_ARROW,
  }
}

// It gathers on the tip while he draws the bow, flies along, and bursts open in
// the button.
function findGlow(shot: Shot, archer: Archer | null): Glow | null {
  const { seconds, story, curve, moment } = shot
  const { button, width, height } = moment
  const { scale } = findStand(moment)
  const { letsGoAt, hitsAt, spreadEnd } = story

  if (seconds <= letsGoAt) {
    const arrow = placeArrowOnBow(seconds, story, archer)

    if (arrow == null) {
      return null
    }

    const gathered = readShare(seconds, letsGoAt - 0.24, letsGoAt - 0.02)
    const { tip, direction } = arrow
    const radius = GLOW_ON_BOW * scale * smoothen(gathered)

    return { middle: tip, radius, direction, stretched: 1 }
  }

  const arrow = placeFlyingArrow(seconds, story, { screen: moment, curve })

  if (seconds < hitsAt && arrow != null) {
    const flown = readFlight(seconds, story)

    return {
      middle: arrow.tip,
      radius: mix(GLOW_ON_BOW * scale, GLOW_IN_TARGET, flown),
      direction: arrow.direction,
      stretched: 1 + 0.45 * Math.sin(flown * Math.PI),
    }
  }

  const farthest = Math.hypot(
    Math.max(button.x, width - button.x),
    Math.max(button.y, height - button.y),
  )
  const spread = readTrack(
    [
      [hitsAt, 0],
      [spreadEnd, 1, 'heavy'],
    ],
    seconds,
  )

  return {
    middle: button,
    radius: mix(GLOW_IN_TARGET, farthest + 4, spread),
    direction: 0,
    stretched: 1,
  }
}

function cutGlow({ seconds, story }: Shot, glow: Glow | null): UpperPage {
  if (seconds >= story.spreadEnd) {
    return { kind: 'whole' }
  }

  if (glow == null || glow.radius < 1 || seconds < PAGES_ARE_OPEN_AT) {
    return { kind: 'gone' }
  }

  const { middle, radius, stretched, direction } = glow
  const radiusAlong = radius * stretched
  const outline = [...Array(OUTLINE_POINTS).keys()].map(
    function placeOnEdge(order) {
      const angle = (order / OUTLINE_POINTS) * Math.PI * 2
      const along = Math.cos(angle) * radiusAlong
      const across = Math.sin(angle) * radius

      return {
        x:
          middle.x + along * Math.cos(direction) - across * Math.sin(direction),
        y:
          middle.y + along * Math.sin(direction) + across * Math.cos(direction),
      }
    },
  )

  return {
    kind: 'cut',
    outline,
    phoneCut: {
      kind: 'oval',
      middle,
      radiusAlong,
      radiusAcross: radius,
      turn: toDegrees(direction),
    },
  }
}

// The light falls on the page that is still there.
function drawGlowAround({ light, seconds, story }: Shot, glow: Glow | null) {
  if (glow == null || seconds >= story.spreadEnd) {
    return []
  }

  const { middle, radius, stretched, direction } = glow
  const turn = `translate(${writePoint(middle)}) rotate(${round(toDegrees(direction))}) scale(${round(stretched)} 1)`
  const width = Math.min(radius, WIDEST_HALO)

  return drawHalo({ radius, width }, light.halo).map(function place(ring) {
    return { ...ring, transform: turn }
  })
}

function drawEdgeOfLight(
  { light, seconds, story }: Shot,
  glow: Glow | null,
): SceneShape[] {
  if (glow == null || seconds < story.hitsAt || seconds >= story.spreadEnd) {
    return []
  }

  const { middle, radius } = glow

  return [
    {
      path: drawOval(middle, radius, radius),
      stroke: light.glow,
      strokeWidth: 3,
      opacity: 0.8,
    },
  ]
}

// Thin rings close in on the button while he aims.
function drawTarget({ seconds, story, light, moment }: Shot): SceneShape[] {
  const { button, promise } = moment
  const { arrival, letsGoAt, hitsAt } = story

  if (seconds >= hitsAt) {
    return []
  }

  const appeared = readShare(seconds, arrival.start, arrival.end)
  const opacity = Math.max(appeared, Math.min(promise.calm, 1))

  if (opacity == 0) {
    return []
  }

  const focused = smoothen(readShare(seconds, arrival.end, letsGoAt))
  const breath =
    Math.sin(seconds * 13 + promise.clockSeconds * 5) * (1 - focused)
  const inner = 24.5 + breath
  const outer = mix(38, 31, focused) + breath * 2
  const marks = [0, 1, 2, 3].map(function drawMark(quarter) {
    const across = Math.cos((quarter * Math.PI) / 2)
    const down = Math.sin((quarter * Math.PI) / 2)

    return drawLine([
      { x: button.x + across * (outer - 3), y: button.y + down * (outer - 3) },
      { x: button.x + across * (outer + 5), y: button.y + down * (outer + 5) },
    ])
  })

  return [
    {
      path: drawOval(button, inner, inner),
      stroke: light.glow,
      strokeWidth: 1.5,
      opacity: round(opacity),
    },
    {
      path: drawOval(button, outer, outer),
      stroke: light.glow,
      strokeWidth: 1.5,
      opacity: round(opacity * 0.7),
    },
    {
      path: marks.join(''),
      stroke: light.glow,
      strokeWidth: 2,
      opacity: round(opacity),
    },
  ]
}

// He comes out of a ring of light on the ground, and leaves through one.
function drawGroundRing({ seconds, story, light, moment }: Shot): SceneShape[] {
  const { arrival, turnsIntoLight } = story
  const { x, ground, scale } = findStand(moment)
  const { start } = arrival
  const leaves = turnsIntoLight.start - 0.06
  const open = readTrack(
    [
      [start, 0],
      [start + 0.12, 1, 'slow-down'],
      [arrival.end - 0.04, 1],
      [arrival.end + 0.12, 0],
      [leaves, 0],
      [leaves + 0.12, 1, 'slow-down'],
      [turnsIntoLight.end - 0.02, 1],
      [turnsIntoLight.end + 0.1, 0],
    ],
    seconds,
  )

  if (open < 0.02) {
    return []
  }

  const across = 21 * scale * open
  const high = 4 * scale * open
  const middle = { x, y: ground + scale }

  return [
    {
      path: drawOval(middle, across * 1.2, high * 1.5),
      fill: light.halo,
      opacity: 0.3,
    },
    {
      path: drawOval(middle, across, high),
      fill: light.core,
      stroke: light.glow,
      strokeWidth: 0.9 * scale,
    },
  ]
}

function drawFigure(shot: Shot, archer: Archer): SceneShape[] {
  const { seconds, story, light } = shot
  const arrow = placeArrowOnBow(seconds, story, archer)
  const arrowShapes: SceneShape[] = []

  if (arrow != null) {
    arrowShapes.push(
      ...drawArrow(arrow, {
        light,
        glowing: readShare(seconds, story.letsGoAt - 0.3, story.letsGoAt),
        isTipInTarget: false,
      }),
    )
  }

  const shapes = [
    ...drawArcher(archer, arrowShapes),
    ...drawHeadbandOf(shot, archer),
  ]
  const share = readShareOfLight(shot)

  if (share == 0) {
    return turnOverInTheAir(shot, archer, shapes)
  }

  return turnIntoLight(shot, shapes, share)
}

function drawHeadbandOf(
  { seconds, story, light, moment }: Shot,
  archer: Archer,
): SceneShape[] {
  const kid = poseArcher(archer)
  const archerBefore = placeArcher(seconds - HEADBAND_LAGS, story, moment)
  let headBefore = findStickJoints(kid).head

  if (archerBefore != null) {
    headBefore = findStickJoints(poseArcher(archerBefore)).head
  }

  return drawHeadband(kid, headBefore, { color: light.glow, phase: seconds })
}

function turnOverInTheAir(
  { seconds, story }: Shot,
  archer: Archer,
  shapes: readonly SceneShape[],
): SceneShape[] {
  const turned = (readTrack(story.somersaults, seconds) % 1) * 360

  if (turned == 0) {
    return [...shapes]
  }

  const { hips, neck } = findStickJoints(poseArcher(archer))
  const middle = mixPoints(hips, neck, 0.4)
  const turn = `translate(${writePoint(middle)}) rotate(${round(turned)}) translate(${writePoint({ x: -middle.x, y: -middle.y })})`

  return shapes.map(function turnOver(shape) {
    return { ...shape, transform: turn }
  })
}

// He comes as light and goes as light. In between, 0, he is made of lines.
function readShareOfLight({ seconds, story }: Shot): number {
  const { arrival, turnsIntoLight } = story

  if (seconds < arrival.end) {
    return 1 - readShare(seconds, arrival.start, arrival.end)
  }

  return readShare(seconds, turnsIntoLight.start, turnsIntoLight.end)
}

// He begins to shine, and is drawn together into one thin ray.
function turnIntoLight(
  { light, moment }: Shot,
  shapes: readonly SceneShape[],
  share: number,
): SceneShape[] {
  const shining = round(Math.min(share * 3, 1))
  const { x, ground, scale } = findStand(moment)
  const middle = { x, y: ground - CHEST_HEIGHT * scale }
  const wide = round(1 - 0.97 * smoothen(share))
  const high = round(1 + 0.35 * Math.sin(share * Math.PI) - 0.9 * share ** 4)
  const squeezed = `translate(${writePoint(middle)}) scale(${wide} ${high}) translate(${writePoint({ x: -middle.x, y: -middle.y })})`

  const edges = shapes.map(function shine(shape) {
    const { path, fill, strokeWidth = 0 } = shape
    const edge: SceneShape = {
      path,
      stroke: light.glow,
      strokeWidth: strokeWidth + 1.2 * scale,
      opacity: shining,
    }

    if (fill != null) {
      edge.fill = light.core
    }

    return edge
  })
  const cores = shapes.map(function shineBrighter({ path, strokeWidth = 0 }) {
    return {
      path,
      stroke: light.core,
      strokeWidth: strokeWidth * 0.35,
      opacity: shining,
    }
  })

  return [...shapes, ...edges, ...cores].map(function squeeze(shape) {
    return { ...shape, transform: squeezed }
  })
}

function drawArrowInTheAir(shot: Shot, arrow: ArrowPlace): SceneShape[] {
  const { seconds, story, light, curve, moment } = shot
  const { scale } = findStand(moment)
  const flown = readFlight(seconds, story)
  const trailEnd = readFlight(seconds - 0.15, story)

  const shapes = drawComet(
    {
      curve,
      head: flown,
      tail: trailEnd,
      startWidth: 11 * scale,
      endWidth: 20,
    },
    light,
  )

  if (arrow.scale > 0.05) {
    shapes.push(
      ...drawArrow(arrow, {
        light,
        glowing: 1,
        isTipInTarget: seconds >= story.hitsAt,
      }),
    )
  }

  const burst = readShare(seconds, story.hitsAt, story.hitsAt + 0.26)

  return [
    ...shapes,
    ...drawBurst({ middle: moment.button, radius: 30 }, burst, light),
  ]
}

// He leaps as a ball of light, in a high arc, and becomes the sun or the moon.
function drawJumpingLight(shot: Shot): SceneShape[] {
  const { seconds, story, light, moment } = shot
  const { button } = moment
  const { start, end } = story.home
  const { x, ground, scale } = findStand(moment)

  if (seconds <= start || seconds >= end + 0.17) {
    return []
  }

  const from = { x, y: ground - CHEST_HEIGHT * scale }
  const level = mixPoints(from, button, 0.3)
  const higher = Math.hypot(button.x - x, button.y - from.y) * 0.22
  const curve = {
    from,
    bend: { x: level.x, y: level.y - higher },
    to: button,
  }
  const head = readJump(seconds, shot)
  const tail = readJump(seconds - 0.1, shot)
  const largeRadius = 4.4 * scale
  const comet = {
    curve,
    head,
    tail,
    startWidth: largeRadius * 2,
    endWidth: 17,
  }
  const shapes = drawComet(comet, light)

  if (seconds < end) {
    const grown = readShare(seconds, start, start + 0.06)
    const radius = mix(largeRadius, 11, head) * grown

    shapes.push(...drawLightBall(followCurve(curve, head), radius, light))
  }

  const arrived = readShare(seconds, end - 0.005, end + 0.17)

  if (arrived > 0) {
    // The button glows with the light it has caught.
    shapes.push({
      path: drawOval(button, 21, 21),
      stroke: light.halo,
      strokeWidth: 7,
      opacity: round(0.7 * (1 - arrived)),
    })
  }

  return [
    ...shapes,
    ...drawBurst({ middle: button, radius: 24 }, arrived, light),
  ]
}

function readJump(seconds: number, { story }: Shot): number {
  const { start, end } = story.home

  return readShare(seconds, start, end) ** 1.35
}
