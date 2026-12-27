import Svg, { Path } from 'react-native-svg'

import { createNeedleField, moveNeedles } from './compass-field-needles'
import { drawNeedles, SHEET_SIDE } from './compass-field-picture'
import { useTheme } from './theme-provider'
import { useLivingPicture } from './use-living-picture'
import {
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

const needleDrawing = {
  createScene: createNeedleField,
  moveScene: moveNeedles,
  drawScene: drawNeedles,
}

export function CompassField(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={NeedleDrawing} />
}

function NeedleDrawing({ state, level, size, area }: DrawingProps) {
  const theme = useTheme()
  const picture = useLivingPicture(needleDrawing, { state, level, size, area })

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${SHEET_SIDE} ${SHEET_SIDE}`}
      width="100%"
    >
      <Path
        d={picture.trailing}
        fill={theme.foreground}
        opacity={0.32 - picture.softness * 0.08}
        stroke={theme.foreground}
        strokeWidth={picture.outline}
      />
      <Path
        d={picture.pointing}
        fill={theme.foreground}
        opacity={0.9 - picture.softness * SOFTEST}
        stroke={theme.foreground}
        strokeWidth={picture.outline}
      />
      <Path
        d={picture.lit}
        fill={theme.primaryInk}
        stroke={theme.primaryInk}
        strokeWidth={picture.outline}
      />
    </Svg>
  )
}

// The resting needles step back, so the voice shows without a color too.
const SOFTEST = 0.36
