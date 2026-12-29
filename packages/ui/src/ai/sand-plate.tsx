import { useId } from 'react'
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { createSand, moveSand } from './sand-plate-grains'
import { drawSand, SHEET_SIDE } from './sand-plate-picture'
import { useLivingPicture } from './use-living-picture'
import {
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

const sandDrawing = {
  createScene: createSand,
  moveScene: moveSand,
  drawScene: drawSand,
}

export function SandPlate(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={SandDrawing} shape="square" />
}

function SandDrawing({ state, level, size, area }: DrawingProps) {
  const design = useDesign()
  const picture = useLivingPicture(sandDrawing, { state, level, size, area })
  // A paint address breaks on the colons that useId puts in.
  const metalId = `sand-plate-metal-${useId().replaceAll(':', '')}`
  // The resting sand steps back, so flying sand shows without a color too.
  const restingOpacity = 1 - picture.softness * 0.32

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${SHEET_SIDE} ${SHEET_SIDE}`}
      width="100%"
    >
      <Defs>
        <LinearGradient id={metalId} x1="0" x2="1" y1="0" y2="1">
          <Stop offset="0" stopColor={design.foreground} stopOpacity={0.1} />
          <Stop
            offset="0.38"
            stopColor={design.foreground}
            stopOpacity={0.02}
          />
          <Stop
            offset="0.52"
            stopColor={design.foreground}
            stopOpacity={0.05}
          />
          <Stop offset="1" stopColor={design.foreground} stopOpacity={0.13} />
        </LinearGradient>
      </Defs>

      <Path d={picture.underside} fill={design.background} />
      <Path d={picture.underside} fill={design.foreground} fillOpacity={0.45} />
      <Path d={picture.rim} fill={design.background} />
      <Path
        d={picture.rim}
        fill={`url(#${metalId})`}
        stroke={design.foreground}
        strokeLinejoin="round"
        strokeOpacity={0.34}
        strokeWidth={picture.lineWidth}
      />
      <Path
        d={picture.swings}
        fill="none"
        stroke={design.foreground}
        strokeOpacity={0.3}
        strokeWidth={picture.lineWidth}
      />

      <Path
        d={picture.shadows}
        stroke={design.foreground}
        strokeLinecap="round"
        strokeOpacity={0.16}
        strokeWidth={picture.grainWidth * 1.3}
      />
      <Path
        d={picture.fine}
        stroke={design.foreground}
        strokeLinecap="round"
        strokeOpacity={restingOpacity * 0.6}
        strokeWidth={picture.grainWidth * 0.8}
      />
      <Path
        d={picture.coarse}
        stroke={design.foreground}
        strokeLinecap="round"
        strokeOpacity={restingOpacity * 0.92}
        strokeWidth={picture.grainWidth}
      />
      <Path
        d={picture.airborne}
        stroke={design.primaryInk}
        strokeLinecap="round"
        strokeWidth={picture.grainWidth * 1.1}
      />
    </Svg>
  )
}
