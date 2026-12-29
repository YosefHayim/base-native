import Svg, { Path } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { createHand, drawHand, moveHand } from './one-line-hand'
import { SHEET_SIDE } from './one-line-pen'
import { useLivingPicture } from './use-living-picture'
import {
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

const lineDrawing = {
  createScene: createHand,
  moveScene: moveHand,
  drawScene: drawHand,
}

export function OneLine(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={LineDrawing} />
}

function LineDrawing({ state, level, size, area }: DrawingProps) {
  const design = useDesign()
  const picture = useLivingPicture(lineDrawing, { state, level, size, area })

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${SHEET_SIDE} ${SHEET_SIDE}`}
      width="100%"
    >
      <Path
        d={picture.line}
        fill={design.foreground}
        fillOpacity={1 - picture.softness * SOFTEST}
      />
      <Path d={picture.bright} fill={design.primaryInk} />
    </Svg>
  )
}

// The rest of a knot steps back, so the bright part shows without a color too.
const SOFTEST = 0.55
