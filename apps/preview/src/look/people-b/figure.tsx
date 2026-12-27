import { Circle, G, Path } from 'react-native-svg'

import { APRON, CLOTHES } from './clothes-parts'
import {
  AGE_LINES,
  BEARDS,
  BROWS,
  CLOSED_EYES,
  EAR,
  EYES,
  FACES,
  FAR_IRIS_X,
  GLASSES,
  type LipTone,
  MOUSTACHE,
  MOUTHS,
  type MouthName,
  type MouthPiece,
  NEAR_IRIS_X,
  NECK,
  NOSES,
  SMALL_EYES,
  SMALL_MOUTHS,
  STUBBLE,
} from './face-parts'
import { COVERS, type Cut, HAIR } from './hair-parts'
import {
  CLOTHS,
  HAIR_COLORS,
  IRIS_COLORS,
  SKINS,
  type Skin,
  type SkinName,
  type Tones,
} from './palette'
import type { Person } from './person'
import { COVER_SHADOWS, HAIR_SHADOWS } from './shadow-parts'

// Few parts on 24 points, every part from 40 points up.
export type Detail = 'few' | 'every'

export interface FigureProps {
  person: Person
  detail?: Detail
}

const EYE_WHITE = '#f6efe8'
const EYE_INK = '#2a1a14'
const TEETH = '#fbf6ef'
const MOUTH_INSIDE = '#5a211e'

interface CutsProps {
  cuts: readonly Cut[]
  tones: Tones
}

function Cuts({ cuts, tones }: CutsProps) {
  return cuts.map(function drawCut(cut) {
    return (
      <Path
        d={cut.path}
        fill={tones[cut.tone]}
        fillRule="evenodd"
        key={cut.path}
      />
    )
  })
}

// Hair, scarves and hats that lie behind the neck.
export function BehindFigure({ person }: FigureProps) {
  const hair = HAIR[person.hair]
  const hairTones = HAIR_COLORS[person.hairColor]

  return (
    <>
      <Cuts cuts={hair.behind} tones={hairTones} />
      {person.cover != 'none' && (
        <Cuts
          cuts={COVERS[person.cover].behind}
          tones={CLOTHS[person.coverCloth]}
        />
      )}
    </>
  )
}

export function BodyFigure({ person }: FigureProps) {
  const skin = SKINS[person.skin]

  return (
    <>
      <Path d={NECK.whole} fill={skin.base} />
      <Path d={NECK.shade} fill={skin.shade} />
      <Path d={NECK.cast} fill={skin.cast} />
      <Cuts cuts={CLOTHES[person.clothes]} tones={CLOTHS[person.cloth]} />
      {person.clothes == 'apron' && <Cuts cuts={APRON} tones={CLOTHS.linen} />}
    </>
  )
}

export function HeadFigure({ person, detail = 'every' }: FigureProps) {
  const skin = SKINS[person.skin]
  const face = FACES[person.face]
  const hairTones = HAIR_COLORS[person.hairColor]
  const nose = NOSES[person.nose]
  const hasEveryPart = detail == 'every'
  const hasEar = person.cover != 'hijab'
  const hasBeard = person.facialHair == 'short' || person.facialHair == 'full'
  const hairShadow = HAIR_SHADOWS[person.hair]
  let coverShadow: string | undefined

  if (person.cover != 'none') {
    coverShadow = COVER_SHADOWS[person.cover]
  }

  return (
    <>
      {hasEar && (
        <>
          <Path d={EAR.whole} fill={skin.base} />
          <Path d={EAR.hollow} fill={skin.shade} />
        </>
      )}
      <Path d={face.face} fill={skin.base} />
      <Path d={face.shade} fill={skin.shade} />
      {hairShadow != null && <Path d={hairShadow} fill={skin.shade} />}
      {coverShadow != null && <Path d={coverShadow} fill={skin.shade} />}
      {hasEveryPart && person.hasAgeLines && hasBeard == false && (
        <Path d={AGE_LINES} fill={skin.shade} fillOpacity={0.7} />
      )}
      <FacialHairFigure person={person} />
      <Path d={nose.shade} fill={skin.shade} />
      {hasEveryPart && <Path d={nose.nostril} fill={skin.deep} />}
      <Path d={BROWS[person.brows]} fill={hairTones.shade} />
    </>
  )
}

function FacialHairFigure({ person }: FigureProps) {
  const hairTones = HAIR_COLORS[person.hairColor]

  switch (person.facialHair) {
    case 'none':
      return null

    case 'stubble':
      return (
        <Path d={STUBBLE} fill={SKINS[person.skin].cast} fillOpacity={0.42} />
      )

    case 'moustache':
      return <Path d={MOUSTACHE} fill={hairTones.base} />

    case 'short':
    case 'full': {
      const beard = BEARDS[person.facialHair]

      return (
        <>
          <Path d={beard.whole} fill={hairTones.base} />
          <Path d={beard.shade} fill={hairTones.shade} />
        </>
      )
    }
  }
}

export function EyeWhites({ person }: FigureProps) {
  const eyes = EYES[person.eyes]

  return <Path d={eyes.whites} fill={EYE_WHITE} />
}

export function Irises({ person }: FigureProps) {
  const { irisY } = EYES[person.eyes]
  const irisColor = IRIS_COLORS[person.iris]
  const hasPupils = person.iris != 'dark'

  return (
    <>
      <Circle cx={FAR_IRIS_X} cy={irisY} fill={irisColor} r={4.5} />
      <Circle cx={NEAR_IRIS_X} cy={irisY} fill={irisColor} r={4.8} />
      {hasPupils && (
        <>
          <Circle cx={FAR_IRIS_X} cy={irisY} fill={EYE_INK} r={2.3} />
          <Circle cx={NEAR_IRIS_X} cy={irisY} fill={EYE_INK} r={2.5} />
        </>
      )}
      <Circle cx={FAR_IRIS_X - 1.6} cy={irisY - 1.6} fill={EYE_WHITE} r={1.2} />
      <Circle
        cx={NEAR_IRIS_X - 1.7}
        cy={irisY - 1.6}
        fill={EYE_WHITE}
        r={1.3}
      />
    </>
  )
}

export function UpperLids({ person }: FigureProps) {
  const eyes = EYES[person.eyes]
  const skin = SKINS[person.skin]

  return (
    <>
      <Path d={eyes.lids} fill={skin.shade} fillOpacity={0.6} />
      <Path d={eyes.lashes} fill={EYE_INK} />
    </>
  )
}

export function ClosedLids({ person }: FigureProps) {
  const skin = SKINS[person.skin]

  return (
    <>
      <Path d={CLOSED_EYES.lids} fill={skin.base} />
      <Path d={CLOSED_EYES.lashes} fill={EYE_INK} />
    </>
  )
}

// Dark skins where dark eyes alone would be lost.
const NEEDS_EYE_WHITES: readonly SkinName[] = ['chestnut', 'cocoa', 'espresso']

export function SmallEyes({ person }: FigureProps) {
  const needsWhites = NEEDS_EYE_WHITES.includes(person.skin)

  if (needsWhites) {
    return (
      <>
        <Path d={SMALL_EYES} fill={EYE_WHITE} />
        <Circle cx={FAR_IRIS_X} cy={93.4} fill={EYE_INK} r={5.4} />
        <Circle cx={NEAR_IRIS_X} cy={93.4} fill={EYE_INK} r={5.6} />
      </>
    )
  }

  return <Path d={SMALL_EYES} fill={EYE_INK} />
}

interface MouthFigureProps {
  skin: Skin
  mouth: MouthName
}

export function MouthFigure({ skin, mouth }: MouthFigureProps) {
  return <MouthPieces pieces={MOUTHS[mouth]} skin={skin} />
}

interface MouthPiecesProps {
  skin: Skin
  pieces: readonly MouthPiece[]
}

export function MouthPieces({ skin, pieces }: MouthPiecesProps) {
  return pieces.map(function drawPiece(piece) {
    return (
      <Path
        d={piece.path}
        fill={readLipColor(piece.tone, skin)}
        key={piece.tone}
      />
    )
  })
}

function readLipColor(tone: LipTone, skin: Skin) {
  switch (tone) {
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

export function SmallMouth({ skin, mouth }: MouthFigureProps) {
  let mouthColor = skin.lip

  if (mouth == 'laugh') {
    mouthColor = TEETH
  }

  return <Path d={SMALL_MOUTHS[mouth]} fill={mouthColor} />
}

// Over the eyes and the mouth: glasses, hair, scarves and hats.
export function OverFigure({ person }: FigureProps) {
  const hair = HAIR[person.hair]
  const hairTones = HAIR_COLORS[person.hairColor]

  return (
    <>
      {person.glasses != 'none' && <GlassesFigure person={person} />}
      {person.hasEarrings && (
        <Circle cx={141.5} cy={115.5} fill="#d9a35c" r={3.6} />
      )}
      <Cuts cuts={hair.front} tones={hairTones} />
      {person.cover != 'none' && (
        <Cuts
          cuts={COVERS[person.cover].front}
          tones={CLOTHS[person.coverCloth]}
        />
      )}
    </>
  )
}

function GlassesFigure({ person }: FigureProps) {
  if (person.glasses == 'none') {
    return null
  }

  const glasses = GLASSES[person.glasses]

  return (
    <G stroke="#241d1b" strokeLinecap="round" strokeLinejoin="round">
      <Path d={glasses.arm} fill="none" strokeWidth={3} />
      <Path
        d={glasses.frame}
        fill="#ffffff"
        fillOpacity={0.1}
        strokeWidth={2.8}
      />
    </G>
  )
}
