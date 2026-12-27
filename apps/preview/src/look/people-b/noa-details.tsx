import { Circle, Path } from 'react-native-svg'

import { HAIR_COLORS, SKINS } from './palette'
import { NOA } from './person'

// What only shows when she fills the whole screen.

const FINE_LOCKS =
  'M90 22.800C103 18.600 118 19.300 128.500 25.200C117 21.600 103 21.500 90 22.800ZM98 47C113 46.500 127 50 135 59C125 52.500 112 49.600 98 47ZM137 20.500C145 23.500 149.500 31 147.500 40.500C147 32.500 143.500 25.500 137 20.500Z'
const LOCK_IN_SHADE =
  'M140.500 34C147 45 149.500 59 147.500 74C147.700 59 145.500 46 140.500 34ZM142 60C145.500 68 146.300 78 145 88C144.700 78 144 69 142 60Z'
const LOOSE_HAIRS =
  'M62 38C56.500 45 53.500 54 54 65C51.500 54 54.500 44 62 38ZM147 88C151.500 98 152 110 147.500 122C149.500 110 148.500 99 144.500 91ZM150 70C154.500 78 156 87 154.500 96C154 86 152 78 149 73Z'
const LOWER_LIDS =
  'M69.500 97.600C73.500 100.300 80 100.200 84 96.600C81 102 73 102.200 69.500 97.600ZM103 96.600C108 100.700 115 100.600 119.200 97.200C116 102.600 107.500 102.600 103 96.600Z'

export function NoaHairDetails() {
  const hair = HAIR_COLORS[NOA.hairColor]

  return (
    <>
      <Path d={FINE_LOCKS} fill={hair.light} />
      <Path d={LOCK_IN_SHADE} fill={hair.base} />
      <Path d={LOOSE_HAIRS} fill={hair.base} />
      <Circle cx={140.3} cy={114.2} fill="#f6dcae" r={1.3} />
    </>
  )
}

export function NoaFaceDetails() {
  return <Path d={LOWER_LIDS} fill={SKINS[NOA.skin].shade} fillOpacity={0.55} />
}
