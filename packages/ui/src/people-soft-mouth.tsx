import { Ellipse, Path } from 'react-native-svg'

import { MOUTH_OUTLINES } from './people-soft-face'
import { paintWith } from './people-soft-paints'
import type { PartProps } from './people-soft-parts'

// The mouth opens down from this line.
export const MOUTH_LINE = 144

const OPENED_MOUTH =
  'M106.300 142.400C110.500 145.200 115.500 146 120 146C124.500 146 129.500 145.200 133.700 142.400C131.500 151 127.500 157 120 157C112.500 157 108.500 151 106.300 142.400Z'

const UPPER_TEETH =
  'M109.500 144.300C113 145.600 116.500 146 120 146C123.500 146 127 145.600 130.500 144.300C129 148.800 126 150.400 120 150.400C114 150.400 111 148.800 109.500 144.300Z'

const smile = MOUTH_OUTLINES.smile

export function TalkingLowerLip({ person, paints }: PartProps) {
  let strength = 1

  if (person.hasMakeup == false) {
    strength = 0.62
  }

  return (
    <Path
      d={smile.lowerLip}
      fill={paintWith(paints.lowerLip)}
      opacity={strength}
    />
  )
}

export function OpenedMouth(_props: PartProps) {
  return (
    <>
      <Path d={OPENED_MOUTH} fill="#4d1b1b" />
      <Ellipse cx={120} cy={155} fill="#b25a52" opacity={0.7} rx={6.5} ry={3} />
      <Path d={UPPER_TEETH} fill="#f8f1ea" />
    </>
  )
}

export function LipGlint({ paints }: PartProps) {
  return (
    <>
      <Ellipse
        cx={121}
        cy={154}
        fill={paintWith(paints.dusk)}
        opacity={0.36}
        rx={11}
        ry={3.4}
      />
      <Ellipse
        cx={117}
        cy={149}
        fill={paintWith(paints.glow)}
        opacity={0.55}
        rx={5.5}
        ry={1.4}
      />
    </>
  )
}

export function TalkingUpperLip({ person, paints }: PartProps) {
  let strength = 1

  if (person.hasMakeup == false) {
    strength = 0.62
  }

  return (
    <>
      <Path
        d={smile.upperLip}
        fill={paintWith(paints.upperLip)}
        opacity={strength}
      />
      <Path
        d={smile.line}
        fill="none"
        stroke={person.skin.lipDeep}
        strokeLinecap="round"
        strokeWidth={1.2}
      />
      <Path
        d={smile.corners}
        fill="none"
        opacity={0.22}
        stroke={person.skin.deep}
        strokeLinecap="round"
        strokeWidth={1.2}
      />
    </>
  )
}
