import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import { BlinkingEyes } from './avatar-blinking-eyes'
import {
  BEARD,
  BROWS,
  EYES,
  FRECKLES,
  GLASSES,
  MOUSTACHE,
  MOUTHS,
  NOSES,
} from './avatar-characters-face'
import {
  BehindHead,
  type CharacterPartProps,
  Collar,
  OverHead,
  pickTopperColors,
} from './avatar-characters-hair'
import { HEADS } from './avatar-characters-heads'
import { pickCharacter } from './avatar-characters-parts'
import type { AvatarColors } from './avatar-drawing-colors'

interface CharacterDrawingProps {
  personName: string
  colors: AvatarColors
  blinks: boolean
}

// Where the eyes are drawn, and how far the whole face is lowered so that no
// hair or hat covers the brows.
const EYE_HEIGHT = 57
const FACE_DROP = 4

export function CharacterDrawing({
  personName,
  colors,
  blinks,
}: CharacterDrawingProps) {
  const character = pickCharacter(personName)
  const eyes = EYES[character.eyesNumber]
  const isBehindDarkGlasses = GLASSES[character.glassesNumber]?.isDark
  const turnFace = `translate(${character.faceTurn} ${FACE_DROP})`

  return (
    <>
      <Svg height="100%" viewBox="0 0 96 96" width="100%">
        <Rect fill={colors.ground} height={96} width={96} />
        <BehindHead character={character} colors={colors} />
        <Head character={character} colors={colors} />
        <Collar character={character} colors={colors} />
        <CheeksAndBeard character={character} colors={colors} />
        <OverHead character={character} colors={colors} />
        <Face character={character} colors={colors} />
      </Svg>
      {eyes != null && !isBehindDarkGlasses && (
        <BlinkingEyes
          blinks={blinks && character.eyesBlink}
          eyeLine={EYE_HEIGHT + FACE_DROP}
        >
          <Svg height="100%" viewBox="0 0 96 96" width="100%">
            <G transform={turnFace}>
              <Path
                d={eyes.path}
                fill="none"
                stroke={colors.ink}
                strokeLinecap="round"
                strokeWidth={eyes.thickness}
              />
            </G>
          </Svg>
        </BlinkingEyes>
      )}
    </>
  )
}

function Head({ character, colors }: CharacterPartProps) {
  const head = HEADS[character.headNumber]

  if (head == null) {
    return null
  }

  const headColor = colors[character.headColor]
  const leftEarX = 48 - head.halfWidth
  const rightEarX = 48 + head.halfWidth

  return (
    <>
      {character.hasEars && (
        <>
          <Circle cx={leftEarX} cy={66} fill={headColor} r={7.5} />
          <Circle cx={rightEarX} cy={66} fill={headColor} r={7.5} />
        </>
      )}
      <Path d={head.path} fill={headColor} />
      {/* Lifts the darker colors so the ink lines stay clear on them. */}
      <Path d={head.path} fill={colors.light} fillOpacity={0.22} />
      <Path d={head.shadePath} fill={colors.ink} fillOpacity={0.1} />
      {character.hasEarrings && (
        <>
          <Circle cx={leftEarX + 1} cy={76} fill={colors.light} r={3.5} />
          <Circle cx={rightEarX - 1} cy={76} fill={colors.light} r={3.5} />
        </>
      )}
    </>
  )
}

function CheeksAndBeard({ character, colors }: CharacterPartProps) {
  const topperColors = pickTopperColors({ character, colors })
  const turnFace = `translate(${character.faceTurn} ${FACE_DROP})`

  return (
    <G transform={turnFace}>
      {character.cheekMark == 'blush' && (
        <>
          <Circle cx={30} cy={70} fill={colors.ink} opacity={0.12} r={6} />
          <Circle cx={66} cy={70} fill={colors.ink} opacity={0.12} r={6} />
        </>
      )}
      {character.cheekMark == 'freckles' && (
        <Path
          d={FRECKLES}
          stroke={colors.ink}
          strokeLinecap="round"
          strokeOpacity={0.55}
          strokeWidth={3.5}
        />
      )}
      {character.facialHair == 'beard' && (
        <>
          <Path d={BEARD} fill={topperColors.hair} />
          {/* Keeps the mouth clear on a dark beard. */}
          <Rect
            fill={colors.light}
            height={13}
            opacity={0.8}
            rx={6.5}
            width={26}
            x={35}
            y={69.5}
          />
        </>
      )}
    </G>
  )
}

// Everything on the face that never moves.
function Face({ character, colors }: CharacterPartProps) {
  const mouth = MOUTHS[character.mouthNumber]
  const glasses = GLASSES[character.glassesNumber]
  const turnFace = `translate(${character.faceTurn} ${FACE_DROP})`

  if (mouth == null || glasses == null) {
    return null
  }

  let mouthFill = 'none'
  let glassesFill = 'none'
  let moustache = ''

  if (mouth.isFilled) {
    mouthFill = colors.light
  }

  if (glasses.isDark) {
    glassesFill = colors.ink
  }

  if (character.facialHair == 'moustache') {
    moustache = MOUSTACHE
  }

  const faceLines = [
    { part: 'brows', path: BROWS[character.browsNumber] ?? '', thickness: 4 },
    { part: 'nose', path: NOSES[character.noseNumber] ?? '', thickness: 4 },
    { part: 'moustache', path: moustache, thickness: 5.5 },
  ]
  const drawnLines = faceLines.filter(function hasPath(line) {
    return line.path != ''
  })

  return (
    <G
      stroke={colors.ink}
      strokeLinecap="round"
      strokeLinejoin="round"
      transform={turnFace}
    >
      {drawnLines.map(function drawLine(line) {
        return (
          <Path
            d={line.path}
            fill="none"
            key={line.part}
            strokeWidth={line.thickness}
          />
        )
      })}
      <Path d={mouth.path} fill={mouthFill} strokeWidth={mouth.thickness} />
      {glasses.path != '' && (
        <Path d={glasses.path} fill={glassesFill} strokeWidth={4} />
      )}
    </G>
  )
}
