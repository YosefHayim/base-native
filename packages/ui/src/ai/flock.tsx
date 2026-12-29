import { useId } from 'react'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { createFlock, moveFlock } from './flock-birds'
import { drawFlock, SHEET_SIDE } from './flock-picture'
import { useLivingPicture } from './use-living-picture'
import {
  DRAWING_SIDES,
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

const flockDrawing = {
  createScene: createFlock,
  moveScene: moveFlock,
  drawScene: drawFlock,
}

// From the birds far away to the nearest ones.
const TONES = [
  { name: 'far', opacity: 0.4 },
  { name: 'middle', opacity: 0.6 },
  { name: 'near', opacity: 0.82 },
  { name: 'nearest', opacity: 1 },
]

export function Flock(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={FlockDrawing} />
}

function FlockDrawing({ state, level, size, area }: DrawingProps) {
  const design = useDesign()
  const wireId = useId()
  const picture = useLivingPicture(flockDrawing, { state, level, size, area })
  const pointOnSheet = SHEET_SIDE / DRAWING_SIDES[size]

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${SHEET_SIDE} ${SHEET_SIDE}`}
      width="100%"
    >
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={wireId}
          x1={0}
          x2={SHEET_SIDE}
          y1={0}
          y2={0}
        >
          <Stop offset={0} stopColor={design.foreground} stopOpacity={0} />
          <Stop offset={0.12} stopColor={design.foreground} />
          <Stop offset={0.88} stopColor={design.foreground} />
          <Stop offset={1} stopColor={design.foreground} stopOpacity={0} />
        </LinearGradient>
      </Defs>

      <Path
        d={picture.wires}
        fill="none"
        stroke={`url(#${wireId})`}
        strokeOpacity={picture.wireOpacity}
        strokeWidth={pointOnSheet}
      />

      {TONES.map(function showTone(tone, index) {
        return (
          <Path
            d={picture.tones[index] ?? ''}
            fill={design.foreground}
            fillOpacity={tone.opacity}
            key={tone.name}
          />
        )
      })}

      <Path d={picture.leader} fill={design.primaryInk} />
    </Svg>
  )
}
