import { useId } from 'react'
import Svg, { Circle, Defs, Path, RadialGradient, Stop } from 'react-native-svg'

import { createCorona, drawCorona, moveCorona } from './eclipse-corona'
import { MIDDLE, MOON_RADIUS, SHEET_SIDE } from './eclipse-rays'
import { useTheme } from './theme-provider'
import { useLivingPicture } from './use-living-picture'
import {
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

const coronaDrawing = {
  createScene: createCorona,
  moveScene: moveCorona,
  drawScene: drawCorona,
}

export function Eclipse(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={CoronaDrawing} />
}

function CoronaDrawing({ state, level, size, area }: DrawingProps) {
  const theme = useTheme()
  const lightId = useId()
  const picture = useLivingPicture(coronaDrawing, { state, level, size, area })
  const { sun, diamond } = picture

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${SHEET_SIDE} ${SHEET_SIDE}`}
      width="100%"
    >
      <Defs>
        <RadialGradient
          cx={MIDDLE}
          cy={MIDDLE}
          gradientUnits="userSpaceOnUse"
          id={lightId}
          r={MIDDLE}
        >
          <Stop
            offset={MOON_RADIUS / MIDDLE}
            stopColor={theme.foreground}
            stopOpacity={0.9}
          />
          <Stop offset={0.72} stopColor={theme.foreground} stopOpacity={0.5} />
          <Stop offset={1} stopColor={theme.foreground} stopOpacity={0.14} />
        </RadialGradient>
      </Defs>

      <Path d={picture.openRays} fill={`url(#${lightId})`} />
      <Path
        d={picture.archedRays}
        fill="none"
        stroke={`url(#${lightId})`}
        strokeLinecap="round"
        strokeWidth={picture.rayWidth}
      />

      <Circle cx={sun.x} cy={sun.y} fill={theme.primaryInk} r={sun.radius} />
      <Circle
        cx={MIDDLE}
        cy={MIDDLE}
        fill={theme.background}
        r={picture.gapRadius}
      />
      <Circle cx={MIDDLE} cy={MIDDLE} fill={MOON} r={MOON_RADIUS} />
      <Path d={picture.beads} fill={theme.primaryInk} />

      <Circle
        cx={MIDDLE}
        cy={MIDDLE}
        fill="none"
        r={picture.ringRadius}
        stroke={theme.foreground}
        strokeOpacity={picture.ringOpacity}
        strokeWidth={picture.ringWidth}
      />
      <Circle
        cx={MIDDLE}
        cy={MIDDLE}
        fill="none"
        r={picture.ringRadius}
        stroke={theme.primaryInk}
        strokeOpacity={picture.brightRingOpacity}
        strokeWidth={picture.ringWidth}
      />

      <Path d={picture.flare} fill={theme.primaryInk} />
      <Circle
        cx={diamond.x}
        cy={diamond.y}
        fill={theme.primaryInk}
        r={diamond.radius}
        stroke={theme.background}
        strokeWidth={diamond.radius * 0.3}
      />
    </Svg>
  )
}

// The night side of the moon is black in every theme.
const MOON = '#000000'
