import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import {
  BROWS,
  type Character,
  EYES,
  GLASSES,
  HEADS,
  MOUTHS,
  NOSES,
  pickCharacter,
  TOPPERS,
} from './avatar-characters-parts'
import type { AvatarColors } from './avatar-drawing-colors'

interface CharacterDrawingProps {
  personName: string
  colors: AvatarColors
}

export function CharacterDrawing({
  personName,
  colors,
}: CharacterDrawingProps) {
  const character = pickCharacter(personName)

  return (
    <Svg height="100%" viewBox="0 0 96 96" width="100%">
      <Rect fill={colors.ground} height={96} width={96} />
      <Head character={character} colors={colors} />
      <Topper character={character} colors={colors} />
      <Face character={character} ink={colors.ink} />
    </Svg>
  )
}

interface CharacterPartProps {
  character: Character
  colors: AvatarColors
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
    </>
  )
}

function Topper({ character, colors }: CharacterPartProps) {
  const head = HEADS[character.headNumber]
  const topper = TOPPERS[character.topperNumber]

  if (head == null || topper == null) {
    return null
  }

  let topperFill = colors.ink

  if (character.topperColor == 'other' && character.headColor == 'main') {
    topperFill = colors.second
  }

  if (character.topperColor == 'other' && character.headColor == 'second') {
    topperFill = colors.main
  }

  const widthShare = head.halfWidth / 32
  const fitToHead = `translate(48 ${head.top}) scale(${widthShare} 1)`

  return (
    <G transform={fitToHead}>
      {topper.shapePath != '' && (
        <Path d={topper.shapePath} fill={topperFill} />
      )}
      {topper.linePath != '' && (
        <Path
          d={topper.linePath}
          fill="none"
          stroke={topperFill}
          strokeLinecap="round"
          strokeWidth={topper.lineThickness}
        />
      )}
    </G>
  )
}

interface FaceProps {
  character: Character
  ink: string
}

function Face({ character, ink }: FaceProps) {
  const eyes = EYES[character.eyesNumber]
  const mouth = MOUTHS[character.mouthNumber]
  // Lowered so that no hair or hat covers the brows.
  const turnFace = `translate(${character.faceTurn} 4)`

  if (eyes == null || mouth == null) {
    return null
  }

  const brows = BROWS[character.browsNumber] ?? ''
  const nose = NOSES[character.noseNumber] ?? ''
  const glasses = GLASSES[character.glassesNumber] ?? ''
  const faceLines = [
    { part: 'eyes', path: eyes.path, thickness: eyes.thickness },
    { part: 'brows', path: brows, thickness: 4 },
    { part: 'nose', path: nose, thickness: 4 },
    { part: 'mouth', path: mouth.path, thickness: mouth.thickness },
    { part: 'glasses', path: glasses, thickness: 4 },
  ]
  const drawnLines = faceLines.filter(function hasPath(line) {
    return line.path != ''
  })

  return (
    <G transform={turnFace}>
      {drawnLines.map(function drawLine(line) {
        return (
          <Path
            d={line.path}
            fill="none"
            key={line.part}
            stroke={ink}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={line.thickness}
          />
        )
      })}
    </G>
  )
}
