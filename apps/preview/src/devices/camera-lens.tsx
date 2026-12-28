import { useId } from 'react'
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg'

interface CameraLensProps {
  side: number
}

// A real lens from the front: a ring, dark glass, the violet and green of its
// coating, and the light of the room as one small spark.
export function CameraLens({ side }: CameraLensProps) {
  const paintId = useId()

  return (
    <Svg aria-hidden height={side} viewBox="0 0 24 24" width={side}>
      <Defs>
        <RadialGradient cx="0.5" cy="0.62" id={`${paintId}-glass`} r="0.55">
          <Stop offset="0" stopColor={COATING_BLUE} />
          <Stop offset="0.55" stopColor={DEEP_GLASS} />
          <Stop offset="1" stopColor={LENS_BLACK} />
        </RadialGradient>
      </Defs>
      <Circle cx="12" cy="12" fill={LENS_RING} r="12" />
      <Circle cx="12" cy="12" fill={LENS_BLACK} r="10.600" />
      <Circle cx="12" cy="12" fill={`url(#${paintId}-glass)`} r="8.600" />
      <Path
        d="M5.800 13.600a6.400 6.400 0 0 0 12.400 0"
        fill="none"
        opacity="0.55"
        stroke={COATING_VIOLET}
        strokeLinecap="round"
        strokeWidth="1.500"
      />
      <Circle cx="12" cy="12" fill={LENS_BLACK} r="3" />
      <Circle cx="9.200" cy="8" fill={ROOM_LIGHT} opacity="0.9" r="1.300" />
      <Circle
        cx="14.800"
        cy="16"
        fill={COATING_GREEN}
        opacity="0.5"
        r="0.900"
      />
    </Svg>
  )
}

const LENS_RING = '#1d1f25'
const LENS_BLACK = '#05060a'
const DEEP_GLASS = '#10162b'
const COATING_BLUE = '#2f4590'
const COATING_VIOLET = '#6a5bd0'
const COATING_GREEN = '#7fd0c0'
const ROOM_LIGHT = '#c3d2ff'
