import { G, Path } from 'react-native-svg'

import { COLLARS } from './avatar-characters-face'
import { HEADS } from './avatar-characters-heads'
import type { Character } from './avatar-characters-parts'
import { TOPPERS } from './avatar-characters-toppers'
import type { AvatarColors } from './avatar-drawing-colors'

export interface CharacterPartProps {
  character: Character
  colors: AvatarColors
}

// The hair takes ink or the set's other color; cloth never takes the head's.
export function pickTopperColors({ character, colors }: CharacterPartProps) {
  let otherColor = colors.second

  if (character.headColor == 'second') {
    otherColor = colors.main
  }

  if (character.topperColor == 'other') {
    return { hair: otherColor, worn: otherColor }
  }

  return { hair: colors.ink, worn: otherColor }
}

function fitToHead(character: Character) {
  const head = HEADS[character.headNumber]
  const widthShare = (head?.halfWidth ?? 32) / 32

  return `translate(48 ${head?.top ?? 24}) scale(${widthShare} 1)`
}

export function BehindHead({ character, colors }: CharacterPartProps) {
  const topper = TOPPERS[character.topperNumber]

  if (topper == null || topper.backPath == '') {
    return null
  }

  const topperColors = pickTopperColors({ character, colors })
  let backColor = topperColors.hair

  if (topper.backIsWorn) {
    backColor = topperColors.worn
  }

  return (
    <G transform={fitToHead(character)}>
      <Path d={topper.backPath} fill={backColor} />
      <Path d={topper.backPath} fill={colors.ink} fillOpacity={0.18} />
    </G>
  )
}

export function Collar({ character, colors }: CharacterPartProps) {
  const collar = COLLARS[character.collarNumber] ?? ''

  if (collar == '') {
    return null
  }

  const topperColors = pickTopperColors({ character, colors })

  return <Path d={collar} fill={topperColors.worn} />
}

export function OverHead({ character, colors }: CharacterPartProps) {
  const topper = TOPPERS[character.topperNumber]

  if (topper == null) {
    return null
  }

  const topperColors = pickTopperColors({ character, colors })

  return (
    <G transform={fitToHead(character)}>
      {topper.hairPath != '' && (
        <Path d={topper.hairPath} fill={topperColors.hair} />
      )}
      {topper.strandPath != '' && (
        <Path
          d={topper.strandPath}
          fill="none"
          stroke={topperColors.hair}
          strokeLinecap="round"
          strokeWidth={topper.strandThickness}
        />
      )}
      {topper.wornPath != '' && (
        <Path d={topper.wornPath} fill={topperColors.worn} />
      )}
      {topper.foldPath != '' && (
        <Path
          d={topper.foldPath}
          fill="none"
          stroke={colors.light}
          strokeLinecap="round"
          strokeOpacity={0.45}
          strokeWidth={4}
        />
      )}
    </G>
  )
}
