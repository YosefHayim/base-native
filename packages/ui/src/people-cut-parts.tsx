import { Circle, G, Path } from 'react-native-svg'

import type { Cut, SkinTones, Tones } from './people-cut-colors'
import {
  AGE_LINES,
  CLOSED_EYES,
  EAR,
  FAR_IRIS_X,
  FRECKLES,
  LONG_LASHES,
  LOWER_LIDS,
  MOUSTACHE,
  MOUTHS,
  type MouthPiece,
  NEAR_IRIS_X,
  NECK,
  SMALL_EYES,
  SMALL_MOUTHS,
  STUBBLE,
} from './people-cut-face'
import type { CutPerson } from './people-cut-person'

export interface PartProps {
  person: CutPerson
}

const EYE_WHITE = '#f6efe8'
const EYE_INK = '#2a1a14'
const TEETH = '#fbf6ef'
const MOUTH_INSIDE = '#5a211e'
const GLASSES_COLOR = '#241d1b'
const EARRING_COLOR = '#d9a35c'

interface CutsProps {
  cuts: readonly Cut[]
  tones: Tones
}

function Cuts({ cuts, tones }: CutsProps) {
  return cuts.map(function drawCut({ path, tone }) {
    return <Path d={path} fill={tones[tone]} fillRule="evenodd" key={path} />
  })
}

// Hair and scarves that lie behind the neck.
export function HairBehind({ person }: PartProps) {
  return (
    <>
      <Cuts cuts={person.hair.behind} tones={person.hairTones} />
      <Cuts cuts={person.covering.behind} tones={person.coveringTones} />
    </>
  )
}

export function Neck({ person }: PartProps) {
  const { skin } = person

  return (
    <>
      <Path d={NECK.whole} fill={skin.base} />
      <Path d={NECK.shade} fill={skin.shade} />
      <Path d={NECK.cast} fill={skin.cast} />
    </>
  )
}

export function WornClothes({ person }: PartProps) {
  return (
    <>
      <Cuts cuts={person.clothes} tones={person.clothTones} />
      <Cuts cuts={person.apron} tones={person.apronTones} />
    </>
  )
}

// The head without a face, with what the hair throws on it.
export function Head({ person }: PartProps) {
  const { skin, face, hair, covering, beard } = person

  return (
    <>
      {person.hasEarInSight && (
        <>
          <Path d={EAR.whole} fill={skin.base} />
          <Path d={EAR.hollow} fill={skin.shade} />
        </>
      )}
      <Path d={face.face} fill={skin.base} />
      <Path d={face.shade} fill={skin.shade} />
      {hair.shadow != null && <Path d={hair.shadow} fill={skin.shade} />}
      {covering.shadow != null && (
        <Path d={covering.shadow} fill={skin.shade} />
      )}
      {person.hasStubble && (
        <Path d={STUBBLE} fill={skin.cast} fillOpacity={0.42} />
      )}
      {beard != null && (
        <>
          <Path d={beard.whole} fill={person.hairTones.base} />
          <Path d={beard.shade} fill={person.hairTones.shade} />
        </>
      )}
    </>
  )
}

// A nose comes out of the face, so it moves further than the eyes.
function turnNose({ turn }: CutPerson): number {
  return turn * 0.35
}

export function NoseAndBrows({ person }: PartProps) {
  const { skin, nose, hairTones } = person

  return (
    <>
      {person.hasMoustache && <Path d={MOUSTACHE} fill={hairTones.base} />}
      <G x={turnNose(person)}>
        <Path d={nose.shade} fill={skin.shade} />
        <Path d={nose.nostril} fill={skin.deep} />
      </G>
      <Path d={person.brows} fill={hairTones.shade} />
    </>
  )
}

export function YearsAndFreckles({ person }: PartProps) {
  const { skin, beard } = person

  return (
    <>
      {person.hasFreckles && (
        <Path
          d={FRECKLES}
          fill="none"
          stroke={skin.shade}
          strokeLinecap="round"
          strokeWidth={1.9}
        />
      )}
      {person.hasAgeLines && beard == null && (
        <Path d={AGE_LINES} fill={skin.shade} fillOpacity={0.75} />
      )}
    </>
  )
}

export function EyeWhites({ person }: PartProps) {
  return <Path d={person.eyes.whites} fill={EYE_WHITE} />
}

export function Irises({ person }: PartProps) {
  const { irisY } = person.eyes
  const irises = drawTwoDots(FAR_IRIS_X, NEAR_IRIS_X, irisY)
  const glints = drawTwoDots(FAR_IRIS_X - 1.6, NEAR_IRIS_X - 1.6, irisY - 1.6)

  return (
    <G fill="none" strokeLinecap="round">
      <Path d={irises} stroke={person.eyeColor} strokeWidth={9.4} />
      {person.hasPupils && (
        <Path d={irises} stroke={EYE_INK} strokeWidth={4.8} />
      )}
      <Path d={glints} stroke={EYE_WHITE} strokeWidth={2.5} />
    </G>
  )
}

// Two lines too short to see, each with a round end. That is one shape less
// than two circles, on every face in a list.
function drawTwoDots(farX: number, nearX: number, y: number): string {
  return `M${farX} ${y}h.01M${nearX} ${y}h.01`
}

export function UpperLids({ person }: PartProps) {
  return (
    <>
      <Path d={person.eyes.lids} fill={person.skin.shade} fillOpacity={0.6} />
      <Path d={person.eyes.lashes} fill={EYE_INK} />
      {person.hasMakeup && <Path d={LONG_LASHES} fill={EYE_INK} />}
    </>
  )
}

export function LowerLids({ person }: PartProps) {
  return <Path d={LOWER_LIDS} fill={person.skin.shade} fillOpacity={0.55} />
}

export function ClosedLids({ person }: PartProps) {
  return (
    <>
      <Path d={CLOSED_EYES.lids} fill={person.skin.base} />
      <Path d={CLOSED_EYES.lashes} fill={EYE_INK} />
    </>
  )
}

export function SmallEyes({ person }: PartProps) {
  if (person.needsEyeWhites) {
    const irises = drawTwoDots(FAR_IRIS_X, NEAR_IRIS_X, 93.4)

    return (
      <>
        <Path d={SMALL_EYES} fill={EYE_WHITE} />
        <Path
          d={irises}
          fill="none"
          stroke={EYE_INK}
          strokeLinecap="round"
          strokeWidth={11}
        />
      </>
    )
  }

  return <Path d={SMALL_EYES} fill={EYE_INK} />
}

export function Mouth({ person }: PartProps) {
  return <MouthPieces pieces={MOUTHS[person.expression]} skin={person.skin} />
}

interface MouthPiecesProps {
  skin: SkinTones
  pieces: readonly MouthPiece[]
}

export function MouthPieces({ skin, pieces }: MouthPiecesProps) {
  return pieces.map(function drawPiece({ part, path }) {
    return <Path d={path} fill={readMouthColor(part, skin)} key={part} />
  })
}

function readMouthColor(part: MouthPiece['part'], skin: SkinTones): string {
  switch (part) {
    case 'lip':
      return skin.lip

    case 'lipLight':
      return skin.lipLight

    case 'teeth':
      return TEETH

    case 'inside':
      return MOUTH_INSIDE

    case 'fold':
      return skin.shade
  }
}

export function SmallMouth({ person }: PartProps) {
  let mouthColor = person.skin.lip

  if (person.expression == 'laugh') {
    mouthColor = TEETH
  }

  return <Path d={SMALL_MOUTHS[person.expression]} fill={mouthColor} />
}

export function WornGlasses({ person }: PartProps) {
  if (person.glasses == null) {
    return null
  }

  const { arm, frame } = person.glasses

  return (
    <G stroke={GLASSES_COLOR} strokeLinecap="round" strokeLinejoin="round">
      <Path d={arm} fill="none" strokeWidth={3} />
      <Path d={frame} fill="#ffffff" fillOpacity={0.1} strokeWidth={2.8} />
    </G>
  )
}

// Over the face: an earring, hair, scarves and hats.
export function HairInFront({ person }: PartProps) {
  return (
    <>
      {person.hasEarrings && (
        <Circle cx={141.5} cy={115.5} fill={EARRING_COLOR} r={3.6} />
      )}
      <Cuts cuts={person.hair.front} tones={person.hairTones} />
      <Cuts cuts={person.covering.front} tones={person.coveringTones} />
    </>
  )
}
