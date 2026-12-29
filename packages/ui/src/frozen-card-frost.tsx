import { useId } from 'react'
import Svg, {
  Defs,
  G,
  Mask,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

import { createFerns, FROST_SIZE } from './frozen-card-ferns'
import { type FrostPose, readGrownShare } from './frozen-card-rules'

interface FrostProps {
  pose: FrostPose
  // The way of the finger, as the lines of a drawing.
  rubbed: string
}

interface FernsProps {
  growth: number
  color: string
  shift: number
  strength: number
}

// Milky at the edges first, with ferns of ice that grow toward the middle.
export function Frost({ pose, rubbed }: FrostProps) {
  // A paint address breaks on the colons that useId puts in.
  const id = useId().replaceAll(':', '')
  const milkId = `frozen-card-milk-${id}`
  const holesId = `frozen-card-holes-${id}`

  const { growth, rub } = pose
  const clearMiddle = Math.max(0.9 - growth * 0.9, 0)
  const milkInMiddle = Math.max(growth - 0.5, 0) * 2 * MILK_IN_MIDDLE

  if (growth == 0) {
    return null
  }

  return (
    <Svg
      height="100%"
      preserveAspectRatio="none"
      viewBox={`0 0 ${FROST_SIZE.width} ${FROST_SIZE.height}`}
      width="100%"
    >
      <Defs>
        <RadialGradient
          cx={FROST_SIZE.width / 2}
          cy={FROST_SIZE.height / 2}
          gradientUnits="userSpaceOnUse"
          id={milkId}
          r={FROST_SIZE.width * 0.59}
        >
          <Stop
            offset={clearMiddle}
            stopColor={ICE}
            stopOpacity={milkInMiddle}
          />
          <Stop
            offset={1}
            stopColor={ICE}
            stopOpacity={Math.min(growth * 3, 1) * MILK_AT_EDGE}
          />
        </RadialGradient>

        <Mask
          height={FROST_SIZE.height}
          id={holesId}
          maskUnits="userSpaceOnUse"
          width={FROST_SIZE.width}
          x={0}
          y={0}
        >
          <Rect
            fill={KEEPS_FROST}
            height={FROST_SIZE.height}
            width={FROST_SIZE.width}
          />
          <G
            fill="none"
            opacity={rub}
            stroke={TAKES_FROST}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <Path d={rubbed} strokeWidth={RUB_WIDTH - 22} />
            <Path d={rubbed} strokeOpacity={0.5} strokeWidth={RUB_WIDTH - 8} />
            <Path d={rubbed} strokeOpacity={0.3} strokeWidth={RUB_WIDTH + 8} />
          </G>
        </Mask>
      </Defs>

      <G mask={`url(#${holesId})`}>
        <Rect
          fill={`url(#${milkId})`}
          height={FROST_SIZE.height}
          width={FROST_SIZE.width}
        />
        <Ferns color={ICE_SHADOW} growth={growth} shift={1.6} strength={0.22} />
        <Ferns color={ICE} growth={growth} shift={0} strength={0.95} />
      </G>
    </Svg>
  )
}

function Ferns({ growth, color, shift, strength }: FernsProps) {
  return (
    <G
      fill="none"
      opacity={strength}
      stroke={color}
      strokeLinecap="round"
      transform={`translate(${shift} ${shift})`}
    >
      {FERNS.map(function drawGroup(group) {
        const grown = readGrownShare(growth, group.startsAt)

        // A line without length would still show its round end.
        if (grown == 0) {
          return null
        }

        return (
          <Path
            d={group.lines}
            key={group.id}
            strokeDasharray={[group.length, group.length]}
            strokeDashoffset={group.length * (1 - grown)}
            strokeWidth={group.width}
          />
        )
      })}
    </G>
  )
}

const FERNS = createFerns()
export const RUB_WIDTH = 104
// Ice is white in every design. The dark line beside it shows it on white.
export const ICE = '#ffffff'
const ICE_SHADOW = '#000000'
const KEEPS_FROST = '#ffffff'
const TAKES_FROST = '#000000'
const MILK_AT_EDGE = 0.78
const MILK_IN_MIDDLE = 0.4
