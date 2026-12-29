import { useId } from 'react'
import Svg, {
  Circle,
  Defs,
  Ellipse,
  G,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'

interface MoodSliderFaceProps {
  // From 0, awful, to 1, great.
  mood: number
  // From -1, turned to the left, to 1, turned to the right.
  turn: number
  side: number
}

// Measures on a ball that is 100 wide.
interface FaceShape {
  browHeight: number
  browArch: number
  browWorry: number
  eyeWidth: number
  eyeRoundness: number
  eyeRise: number
  eyeFall: number
  eyeDroop: number
  mouthWidth: number
  mouthHeight: number
  mouthBend: number
  mouthOpening: number
}

type FaceSide = -1 | 1

export function MoodSliderFace({ mood, turn, side }: MoodSliderFaceProps) {
  // A paint address breaks on the colons that useId puts in.
  const ballId = `mood-slider-ball-${useId().replaceAll(':', '')}`
  const shape = readFaceShape(mood)
  const blush = Math.max(mood - 0.5, 0) * 0.9
  const lookAside = `translate(${turn * 11} 0) rotate(${turn * 7} 50 50)`

  return (
    <Svg height={side} viewBox="0 0 100 100" width={side}>
      <Defs>
        <RadialGradient cx="40%" cy="28%" id={ballId} r="78%">
          <Stop offset="0" stopColor={BALL_LIT} />
          <Stop offset="0.5" stopColor={BALL_BODY} />
          <Stop offset="1" stopColor={BALL_SHADE} />
        </RadialGradient>
      </Defs>

      <Circle cx={50} cy={50} fill={`url(#${ballId})`} r={50} />

      <G transform={lookAside}>
        <G fill={BLUSH} opacity={blush}>
          <Ellipse cx={20} cy={60} rx={8} ry={5.5} />
          <Ellipse cx={80} cy={60} rx={8} ry={5.5} />
        </G>

        <G
          fill="none"
          stroke={INK}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={3.8}
        >
          <Path d={drawBrow(shape, -1)} />
          <Path d={drawBrow(shape, 1)} />
          <Path d={drawEye(shape, -1)} fill={INK} />
          <Path d={drawEye(shape, 1)} fill={INK} />
          <Path d={drawMouth(shape)} fill={INK} />
        </G>
      </G>
    </Svg>
  )
}

// A porcelain ball with an ink drawing on it, the same by day and by night.
const BALL_LIT = '#ffffff'
const BALL_BODY = '#f6f6f7'
const BALL_SHADE = '#cfd0d6'
const INK = '#1d1d20'
const BLUSH = '#ff9b7a'

const MIDDLE = 50
const EYE_DISTANCE = 18
const EYE_HEIGHT = 45
const BROW_HALF = 8

const AWFUL: FaceShape = {
  browHeight: 29,
  browArch: 1,
  browWorry: 5,
  eyeWidth: 3.8,
  eyeRoundness: 0.9,
  eyeRise: 0.5,
  eyeFall: 6.5,
  eyeDroop: 1.8,
  mouthWidth: 13,
  mouthHeight: 77,
  mouthBend: -10,
  mouthOpening: 0,
}

const OKAY: FaceShape = {
  browHeight: 28,
  browArch: 3,
  browWorry: 0,
  eyeWidth: 2.4,
  eyeRoundness: 1,
  eyeRise: 5.5,
  eyeFall: 5.5,
  eyeDroop: 0,
  mouthWidth: 10,
  mouthHeight: 70,
  mouthBend: 1,
  mouthOpening: 0,
}

const GREAT: FaceShape = {
  browHeight: 24,
  browArch: 8,
  browWorry: -0.5,
  eyeWidth: 7.5,
  eyeRoundness: 0.45,
  eyeRise: 8.5,
  eyeFall: -7.5,
  eyeDroop: 0,
  mouthWidth: 18,
  mouthHeight: 61,
  mouthBend: 3,
  mouthOpening: 23,
}

// Every line of the face lies somewhere between two faces, so it never jumps.
export function readFaceShape(mood: number): FaceShape {
  if (mood < 0.5) {
    return mixFaces(AWFUL, OKAY, mood * 2)
  }

  return mixFaces(OKAY, GREAT, mood * 2 - 1)
}

function mixFaces(from: FaceShape, to: FaceShape, share: number): FaceShape {
  function mix(measure: keyof FaceShape) {
    return from[measure] + (to[measure] - from[measure]) * share
  }

  return {
    browHeight: mix('browHeight'),
    browArch: mix('browArch'),
    browWorry: mix('browWorry'),
    eyeWidth: mix('eyeWidth'),
    eyeRoundness: mix('eyeRoundness'),
    eyeRise: mix('eyeRise'),
    eyeFall: mix('eyeFall'),
    eyeDroop: mix('eyeDroop'),
    mouthWidth: mix('mouthWidth'),
    mouthHeight: mix('mouthHeight'),
    mouthBend: mix('mouthBend'),
    mouthOpening: mix('mouthOpening'),
  }
}

function drawBrow(shape: FaceShape, faceSide: FaceSide): string {
  const { browHeight, browArch, browWorry } = shape
  const middle = MIDDLE + faceSide * (EYE_DISTANCE + 1)
  const inner = middle - faceSide * BROW_HALF
  const outer = middle + faceSide * BROW_HALF

  return [
    `M ${inner} ${browHeight - browWorry}`,
    `Q ${middle} ${browHeight - browArch}`,
    `${outer} ${browHeight + browWorry}`,
  ].join(' ')
}

// The lower lid climbs above the corners, and an open eye becomes a laugh.
function drawEye(shape: FaceShape, faceSide: FaceSide): string {
  const { eyeWidth, eyeRoundness, eyeRise, eyeFall, eyeDroop } = shape
  const middle = MIDDLE + faceSide * EYE_DISTANCE
  const lidReach = faceSide * eyeWidth * eyeRoundness
  const inner = `${middle - faceSide * eyeWidth} ${EYE_HEIGHT - eyeDroop}`
  const outer = `${middle + faceSide * eyeWidth} ${EYE_HEIGHT + eyeDroop}`
  const upperLid = EYE_HEIGHT - eyeRise
  const lowerLid = EYE_HEIGHT + eyeFall

  return [
    `M ${inner}`,
    `C ${middle - lidReach} ${upperLid} ${middle + lidReach} ${upperLid} ${outer}`,
    `C ${middle + lidReach} ${lowerLid} ${middle - lidReach} ${lowerLid} ${inner}`,
    'Z',
  ].join(' ')
}

// Two lips that lie on each other until the smile opens.
function drawMouth(shape: FaceShape): string {
  const { mouthWidth, mouthHeight, mouthBend, mouthOpening } = shape
  const lipReach = mouthWidth * 0.6
  const left = `${MIDDLE - mouthWidth} ${mouthHeight}`
  const right = `${MIDDLE + mouthWidth} ${mouthHeight}`
  const upperLip = mouthHeight + mouthBend
  const lowerLip = upperLip + mouthOpening

  return [
    `M ${left}`,
    `C ${MIDDLE - lipReach} ${upperLip} ${MIDDLE + lipReach} ${upperLip} ${right}`,
    `C ${MIDDLE + lipReach} ${lowerLip} ${MIDDLE - lipReach} ${lowerLip} ${left}`,
    'Z',
  ].join(' ')
}
