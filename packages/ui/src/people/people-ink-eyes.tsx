import { Path } from 'react-native-svg'
import { LIGHT } from '../design/light-and-shade'
import type { EyeShape } from './people-description'
import { EYE_WHITE, IRIS_EDGE } from './people-ink-colors'
import {
  CLOSED_LID_LINES,
  type EyeDrawing,
  FAR_EYE,
  fitToEye,
  LASHES,
  NEAR_EYE,
} from './people-ink-face'
import type { PartProps } from './people-ink-parts'
import {
  drawCircle,
  drawPenLine,
  drawPenLines,
  drawShape,
  type PenLine,
  type Point,
} from './people-ink-pen'

export function Eyes(props: PartProps) {
  return (
    <>
      <EyeWhites {...props} />
      <Irises {...props} />
      <Lids {...props} />
    </>
  )
}

export function EyeWhites({ person }: PartProps) {
  const farWhite = drawShape(fitToEye(FAR_EYE.white, person.eyeShape))
  const nearWhite = drawShape(fitToEye(NEAR_EYE.white, person.eyeShape))

  return <Path d={`${farWhite}${nearWhite}`} fill={EYE_WHITE} />
}

export function Irises({ person, detail }: PartProps) {
  if (detail == 1) {
    return <Path d={drawIrises(1.12)} fill={person.skinTone.ink} />
  }

  return (
    <>
      <Path d={drawIrises(1)} fill={IRIS_EDGE} />
      <Path d={drawIrises(0.8)} fill={person.eyeTone} />
      {detail == 3 && <Path d={irisGlows} fill={LIGHT} fillOpacity={0.2} />}
      <Path d={drawIrises(0.46)} fill={person.skinTone.ink} />
      <Path d={eyeLights} fill={LIGHT} />
    </>
  )
}

export function Lids({ person, detail, boldness }: PartProps) {
  const { skinTone, eyeShape } = person
  const lines = [...listLidLines(FAR_EYE), ...listLidLines(NEAR_EYE)]

  if (person.hasMakeup) {
    lines.push(...LASHES)
  }

  return (
    <>
      {detail == 3 && (
        <Path
          d={drawLidShadows(eyeShape)}
          fill={skinTone.ink}
          fillOpacity={0.32}
        />
      )}
      {eyeShape != 'open' && (
        <Path d={drawLowLids(eyeShape)} fill={skinTone.base} />
      )}
      <Path
        d={drawPenLines(fitLines(lines, eyeShape), detail, boldness)}
        fill={skinTone.ink}
      />
    </>
  )
}

// What is left of the eyes in the middle of a blink.
export function ClosedLids({ person, detail, boldness }: PartProps) {
  return (
    <Path
      d={drawPenLines(CLOSED_LID_LINES, detail, boldness)}
      fill={person.skinTone.ink}
    />
  )
}

function listLidLines(eye: EyeDrawing): PenLine[] {
  return [eye.upperLid, eye.fold, eye.lowerLid]
}

function fitLines(lines: readonly PenLine[], eyeShape: EyeShape): PenLine[] {
  return lines.map(function fitLine(line) {
    return { ...line, points: fitToEye(line.points, eyeShape) }
  })
}

function drawIrises(growth: number): string {
  const far = drawCircle(FAR_EYE.iris, round(FAR_EYE.irisRadius * growth))
  const near = drawCircle(NEAR_EYE.iris, round(NEAR_EYE.irisRadius * growth))

  return `${far}${near}`
}

function round(radius: number): number {
  return Math.round(radius * 100) / 100
}

// A lower lid covers the top of the iris.
function drawLowLids(eyeShape: EyeShape): string {
  return [FAR_EYE, NEAR_EYE]
    .map(function drawLowLid(eye) {
      const edge = fitToEye(eye.upperLid.points, eyeShape)

      const fold = edge.slice(1, -1).map(function lift([across, down]): Point {
        return [across, down - LID_HEIGHT]
      })

      return drawShape([...edge, ...fold.reverse()])
    })
    .join('')
}

const LID_HEIGHT = 4.4

// The upper lid throws a shadow on the eye.
function drawLidShadows(eyeShape: EyeShape): string {
  return LID_SHADOWS.map(function drawLidShadow(shadow) {
    return drawShape(fitToEye(shadow, eyeShape))
  }).join('')
}

const LID_SHADOWS: readonly (readonly Point[])[] = [
  [
    [86.6, 95],
    [86.6, 95],
    [83.8, 91.2],
    [78.6, 89.6],
    [73.6, 91.2],
    [71, 94.4],
    [71, 94.4],
    [74.6, 93],
    [79, 91.8],
    [83.4, 93],
  ],
  [
    [103.4, 95.2],
    [103.4, 95.2],
    [106.6, 91],
    [112, 89.2],
    [117.8, 90.8],
    [121.4, 94.4],
    [121.4, 94.4],
    [117, 92.8],
    [112, 91.6],
    [107, 92.8],
  ],
]

// The window in the eyes.
const eyeLights = [
  drawCircle([FAR_EYE.iris[0] - 1.6, FAR_EYE.iris[1] - 0.5], 1.1),
  drawCircle([NEAR_EYE.iris[0] - 1.7, NEAR_EYE.iris[1] - 0.6], 1.25),
].join('')

// Light that falls through the eye and lands low on the other side.
const irisGlows = [
  drawPenLine({
    points: [
      [76.4, 95.6],
      [79.4, 96.5],
      [81.6, 94.6],
    ],
    thickness: 1.7,
    detail: 3,
  }),
  drawPenLine({
    points: [
      [109, 95.8],
      [112.4, 96.8],
      [114.8, 94.6],
    ],
    thickness: 1.9,
    detail: 3,
  }),
].join('')
