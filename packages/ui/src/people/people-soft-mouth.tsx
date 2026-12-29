import { Ellipse, Path } from 'react-native-svg'

import { MOUTH_OUTLINES } from './people-soft-face'
import { paintWith } from './people-soft-paints'
import type { PartProps } from './people-soft-parts'
import type { SoftPerson } from './people-soft-person'

// The mouth opens down from this line.
export const MOUTH_LINE = 144

const OPENED_MOUTH =
  'M108.800 143.400C112.400 145 116 145.600 120 145.600C124 145.600 127.600 145 131.200 143.400C130.200 150.800 126.400 154.300 120 154.300C113.600 154.300 109.800 150.800 108.800 143.400Z'

const UPPER_TEETH =
  'M111.400 144.300C114.200 145.300 117 145.600 120 145.600C123 145.600 125.800 145.300 128.600 144.300C127.600 147.700 124.800 148.900 120 148.900C115.200 148.900 112.400 147.700 111.400 144.300Z'

const smile = MOUTH_OUTLINES.smile

// Lips are skin with a little more color, and makeup adds only some of it.
export function readLipStrength(person: SoftPerson): number {
  if (person.hasMakeup) {
    return 0.82
  }

  return 0.54
}

export function TalkingLowerLip({ person, paints }: PartProps) {
  return (
    <Path
      d={smile.lowerLip}
      fill={paintWith(paints.lowerLip)}
      opacity={readLipStrength(person)}
    />
  )
}

export function OpenedMouth(_props: PartProps) {
  return (
    <>
      <Path d={OPENED_MOUTH} fill="#5b2523" />
      <Ellipse
        cx={120}
        cy={152.6}
        fill="#b25a52"
        opacity={0.6}
        rx={5.6}
        ry={2}
      />
      <Path d={UPPER_TEETH} fill="#f3e9e0" />
    </>
  )
}

export function LipGlint({ paints }: PartProps) {
  return (
    <>
      <Ellipse
        cx={121}
        cy={153}
        fill={paintWith(paints.dusk)}
        opacity={0.32}
        rx={10}
        ry={3.2}
      />
      <Ellipse
        cx={117.6}
        cy={smile.glintLine}
        fill={paintWith(paints.glow)}
        opacity={0.34}
        rx={5}
        ry={1.3}
      />
    </>
  )
}

export function TalkingUpperLip({ person, paints }: PartProps) {
  return (
    <>
      <Path
        d={smile.upperLip}
        fill={paintWith(paints.upperLip)}
        opacity={readLipStrength(person)}
      />
      <Path
        d={smile.line}
        fill="none"
        opacity={0.8}
        stroke={person.skin.lipDeep}
        strokeLinecap="round"
        strokeWidth={0.9}
      />
    </>
  )
}
