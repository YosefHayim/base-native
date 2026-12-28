import {
  drawCorona,
  drawHalfShadow,
  drawMoon,
  drawSafetyLine,
  layLine,
  listShadowEdge,
  placeShadow,
  type Shadow,
} from './astronaut-sky'
import {
  COVERING_THE_SUN,
  type EclipsePose,
  FREEING_THE_SUN,
  pickEclipseStory,
  placeOnScreen,
  poseAstronaut,
} from './astronaut-story'
import { makePlayable } from './playable-scene'
import { drawRoundButton } from './scene-button'
import { round, writePoint } from './scene-motion'
import { drawAstronaut, drawJets, findBackpack } from './space-suit'
import {
  layPages,
  type PageCut,
  type PagePiece,
  type PlacedSceneMoment,
  type ScenePicture,
  type SceneShape,
} from './theme-scene'

const LOOKS_OUT = 0.6
const PROMISE_ENDS_AT = 0.3

// While the moon hides the button, its sign changes.
const HIDDEN_WHILE_COVERING = 1.72
const HIDDEN_WHILE_FREEING = 0.6

// A skeleton in a space suit pushes the moon in front of the sun, and the shadow
// crosses the page. For the light it pushes the moon away again.
export const astronautScene = makePlayable({
  name: 'astronaut',
  secondsToDark: COVERING_THE_SUN.end,
  secondsToLight: FREEING_THE_SUN.end,
  secondPress: 'turns-back',
  draw: drawAstronautScene,
})

function drawAstronautScene(moment: PlacedSceneMoment): ScenePicture {
  const { isGettingDark, promise } = moment
  const seconds = readSeconds(moment)
  let lookingOut = 0

  if (seconds < PROMISE_ENDS_AT) {
    lookingOut = LOOKS_OUT * promise.calm
  }

  const pose = poseAstronaut({
    screen: moment,
    isGettingDark,
    seconds,
    lookingOut,
    clockSeconds: promise.clockSeconds,
  })
  const shadow = placeShadow({
    screen: moment,
    isGettingDark,
    seconds,
    sun: pose.sun,
  })
  const pieces = castShadow(shadow, isGettingDark, seconds)
  const drawings = drawSpace(moment, pose, seconds)
  const halfShadow = drawHalfShadow(shadow)
  const hasBothPages = pieces.length == 2

  if (isGettingDark) {
    return {
      pieces,
      art: [
        {
          place: 'on-old-page',
          theme: 'light',
          shapes: [...showWhen(hasBothPages, halfShadow), ...drawings],
        },
        { place: 'on-new-page', theme: 'dark', shapes: drawings },
      ],
    }
  }

  return {
    pieces,
    art: [
      { place: 'on-old-page', theme: 'dark', shapes: drawings },
      {
        place: 'on-new-page',
        theme: 'light',
        shapes: [...showWhen(hasBothPages, halfShadow), ...drawings],
      },
    ],
  }
}

function showWhen(isShown: boolean, shapes: SceneShape[]): SceneShape[] {
  if (isShown) {
    return shapes
  }

  return []
}

function readSeconds({ action, isGettingDark }: PlacedSceneMoment): number {
  if (action.kind == 'pressed') {
    return action.time * pickEclipseStory(isGettingDark).end
  }

  return 0
}

// The dark page is only where the shadow is.
function castShadow(
  shadow: Shadow,
  isGettingDark: boolean,
  seconds: number,
): PagePiece[] {
  const { shadowArrives, shadowLeaves } = pickEclipseStory(isGettingDark)
  const [firstSecond] = shadowArrives[0]
  const lastSecond = shadowLeaves.at(-1)?.[0] ?? 0

  if (seconds <= firstSecond) {
    return [{ page: 'old' }]
  }

  if (seconds >= lastSecond) {
    return [{ page: 'new' }]
  }

  const cut: PageCut = {
    kind: 'cut',
    outline: listShadowEdge(shadow),
    phoneCut: {
      kind: 'oval',
      middle: shadow.middle,
      radiusAlong: shadow.radius * 0.999,
      radiusAcross: shadow.radius * 0.999,
      turn: 0,
    },
  }

  if (isGettingDark) {
    return layPages('new', cut)
  }

  return layPages('old', cut)
}

function drawSpace(
  { isMirrored, isGettingDark, promise }: PlacedSceneMoment,
  pose: EclipsePose,
  seconds: number,
): SceneShape[] {
  const { sun, moon, moonSize, size, kid, lineLength } = pose
  const button = drawRoundButton({
    place: sun,
    turned: readSign(isGettingDark, seconds),
    isMirrored,
  })
  const story = pickEclipseStory(isGettingDark)
  const isOut = seconds > 0.02 && seconds < story.end - 0.06

  if (isOut == false && promise.calm < 0.02) {
    return button
  }

  const clock = seconds + promise.clockSeconds
  const line = drawSafetyLine(
    layLine(sun, placeOnScreen(pose, findBackpack(kid)), {
      length: lineLength,
      seconds: clock,
    }),
    size,
  )
  const astronaut = placeAstronaut(pose, clock)
  const corona = drawCorona({
    middle: sun,
    size,
    strength: pose.corona,
    seconds: clock,
  })
  const moonShapes = drawMoon({
    middle: moon,
    size: moonSize,
    opacity: pose.moonIsSolid,
  })

  if (pose.isBehindButton) {
    return [...corona, ...line, ...astronaut, ...button, ...moonShapes]
  }

  return [...corona, ...line, ...button, ...moonShapes, ...astronaut]
}

function readSign(isGettingDark: boolean, seconds: number): number {
  if (isGettingDark) {
    return Number(seconds > HIDDEN_WHILE_COVERING)
  }

  return Number(seconds < HIDDEN_WHILE_FREEING)
}

// The whole kid is turned as one, so its limbs never flip while it tumbles.
function placeAstronaut(pose: EclipsePose, seconds: number): SceneShape[] {
  const { kid, place, turn, side, visor, thrust } = pose
  const whole = `translate(${writePoint(place)}) rotate(${round(turn)}) scale(${side} 1)`
  const shapes = [
    ...drawJets(kid, thrust, seconds),
    ...drawAstronaut(kid, visor),
  ]

  return shapes.map(function placeShape(shape) {
    if (shape.transform == null) {
      return { ...shape, transform: whole }
    }

    return { ...shape, transform: `${whole} ${shape.transform}` }
  })
}
