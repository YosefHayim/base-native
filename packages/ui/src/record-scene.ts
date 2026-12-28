import { drawDiscJockey, drawHeadphoneParts } from './disc-jockey'
import { makePlayable } from './playable-scene'
import {
  drawDeckAround,
  drawNeedleArm,
  drawRecord,
  findDeck,
  LABEL_COLOR,
  layRecord,
} from './record-deck'
import {
  pickRecordStory,
  placeDiscJockey,
  placeRecord,
  RECORD_TO_DARK,
  RECORD_TO_LIGHT,
  type RecordStory,
} from './record-story'
import {
  clamp,
  drawLine,
  drawOval,
  moveAlongAngle,
  readShare,
  readTrack,
  round,
  slowDown,
  writePoint,
} from './scene-motion'
import type { Point } from './spread-outlines'
import { drawStoryButton, pickThemes } from './story-button'
import type {
  PlacedSceneMoment,
  SceneArt,
  ScenePicture,
  SceneShape,
} from './theme-scene'

const LINE = 1.5
const HEADPHONES_ON_BUTTON = 1.5

// A skeleton with headphones plays the page like a record: to the dark it
// scratches, to the light it turns the record over.
export const recordScene = makePlayable({
  name: 'record',
  secondsToDark: RECORD_TO_DARK.end,
  secondsToLight: RECORD_TO_LIGHT.end,
  secondPress: 'turns-back',
  draw: drawRecordScene,
})

function drawRecordScene(moment: PlacedSceneMoment): ScenePicture {
  const story = pickRecordStory(moment.isGettingDark)
  const seconds = readSeconds(moment, story)
  const record = placeRecord(seconds, story, moment)
  const discJockey = placeDiscJockey(seconds, story, moment)
  const { oldTheme, newTheme } = pickThemes(moment)
  const changed = readShare(seconds, story.changesAt, story.changesAt + 0.14)

  const deck: SceneArt = {
    place: 'over-both',
    theme: newTheme,
    shapes: drawDeckAround(record, moment, changed),
  }
  const recordArt: SceneArt = {
    place: 'over-both',
    theme: 'light',
    shapes: [
      ...drawRecord(record, moment),
      ...drawNeedleArm(moment, {
        lifted: readTrack(story.needleLifted, seconds),
        seen: readTrack(story.needleSeen, seconds),
      }),
      ...drawJerk(seconds, story, moment),
    ],
  }
  const figure: SceneArt = { place: 'over-both', theme: 'light', shapes: [] }

  if (discJockey != null) {
    figure.shapes = [
      ...drawDiscJockey(discJockey),
      ...drawNotes(seconds, story, moment),
    ]
  }

  const headphones: SceneArt = {
    place: 'over-both',
    theme: 'light',
    shapes: drawHeadphonesOnButton(seconds, story, moment),
  }
  const button = drawStoryButton(
    { ...story, seconds, homeAt: story.home.end - 0.06 },
    moment,
  )

  const picture: ScenePicture = {
    pieces: layRecord(record, moment),
    art: [deck, recordArt],
    backdrop: { theme: oldTheme, color: 'fill' },
  }

  // He comes out from behind the button, and then plays in front of it.
  if (discJockey != null && discJockey.scale > 1.4) {
    picture.art.push(...button, headphones, figure)
  } else {
    picture.art.push(figure, ...button, headphones)
  }

  return picture
}

function readSeconds({ action }: PlacedSceneMoment, { end }: RecordStory) {
  if (action.kind == 'pressed') {
    return action.time * end
  }

  return 0
}

// The record stops so suddenly that the air around his hand cracks.
function drawJerk(
  seconds: number,
  { changesAt }: RecordStory,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const flash = readShare(seconds, changesAt, changesAt + 0.2)

  if (flash == 0 || flash == 1) {
    return []
  }

  const { middle, radius } = findDeck(moment)
  const rays = [-2.5, -1.9, -1.3, 1.3, 1.9, 2.5].map(function drawRay(angle) {
    const start = moveAlongAngle(middle, angle, radius * (1.05 + 0.04 * flash))
    const end = moveAlongAngle(middle, angle, radius * (1.1 + 0.08 * flash))

    return drawLine([start, end])
  })

  return [
    {
      path: rays.join(''),
      stroke: LABEL_COLOR,
      strokeWidth: LINE * 3,
      opacity: round(1 - flash ** 3),
    },
  ]
}

// Notes jump out of the record while it plays.
function drawNotes(
  seconds: number,
  { changesAt }: RecordStory,
  moment: PlacedSceneMoment,
): SceneShape[] {
  const { middle, radius } = findDeck(moment)
  const size = radius / 130

  return NOTES.flatMap(function drawNote({ after, x, y }, order) {
    const start = changesAt + after
    const share = readShare(seconds, start, start + 0.5)

    if (share == 0 || share == 1) {
      return []
    }

    const place = {
      x: middle.x + x * radius,
      y: middle.y + (y - 0.42 * slowDown(share)) * radius,
    }
    const turn = Math.sin(share * 9 + order) * 12
    const grown = size * clamp(share * 6, 0, 1)

    return drawNoteAt(place, { turn, grown, opacity: 1 - share ** 4 })
  })
}

const NOTES = [
  { after: 0.14, x: -0.62, y: 0.1 },
  { after: 0.32, x: -0.3, y: -0.12 },
  { after: 0.5, x: -0.72, y: -0.06 },
  { after: 0.68, x: -0.12, y: 0.12 },
]

function drawNoteAt(
  place: Point,
  { turn, grown, opacity }: { turn: number; grown: number; opacity: number },
): SceneShape[] {
  const transform = `translate(${writePoint(place)}) rotate(${round(turn)}) scale(${round(grown)})`
  const heads = `${drawOval({ x: -6, y: 7 }, 4, 3.2)}${drawOval({ x: 7, y: 5 }, 4, 3.2)}`
  const stems = 'M-2.6 6.6V-8.4L10.4 -10.6V4.4'
  const look = { transform, opacity: round(opacity) }

  return [
    { path: `${heads}${stems}`, stroke: 'page', strokeWidth: 6, ...look },
    { path: stems, stroke: 'ink', strokeWidth: 2.6, ...look },
    {
      path: heads,
      fill: LABEL_COLOR,
      stroke: 'ink',
      strokeWidth: 1.6,
      ...look,
    },
  ]
}

// While he waits, the button listens to music. It nods to the beat.
function drawHeadphonesOnButton(
  seconds: number,
  { home }: RecordStory,
  { button, promise }: PlacedSceneMoment,
): SceneShape[] {
  const putOn = readShare(seconds, 0, 0.06)
  const takenAlong = readShare(seconds, 0.07, 0.16)
  const share =
    Math.max(clamp(promise.spring, 0, 1.2), putOn) * (1 - takenAlong)

  if (share <= 0.02 || seconds >= home.start) {
    return []
  }

  const beat = Math.sin(promise.clockSeconds * 11)
  const lift = (1 - share) * -14
  const place = { x: button.x, y: button.y + 17 + lift + beat * promise.calm }
  const transform = `translate(${writePoint(place)}) rotate(${round(beat * 4 * promise.calm)}) scale(${HEADPHONES_ON_BUTTON})`

  return drawHeadphoneParts(LINE / HEADPHONES_ON_BUTTON).map(
    function placeOnButton(shape) {
      return { ...shape, transform, opacity: round(clamp(share, 0, 1)) }
    },
  )
}
