import { useMemo } from 'react'
import Svg, { Path } from 'react-native-svg'

import { mixPaperTones } from './folded-paper-colors'
import { createPaper, movePaper } from './folded-paper-motion'
import {
  drawPaper,
  MOST_LAYERS,
  PAPER_SHEET_SIDE,
} from './folded-paper-picture'
import { useTheme } from './theme-provider'
import { useLivingPicture } from './use-living-picture'
import {
  DRAWING_SIDES,
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

const paperDrawing = {
  createScene: createPaper,
  moveScene: movePaper,
  drawScene: drawPaper,
}

const LAYER_NUMBERS = [...Array(MOST_LAYERS).keys()]

export function FoldedPaper(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={PaperDrawing} shape="square" />
}

function PaperDrawing({ state, level, size, area }: DrawingProps) {
  const theme = useTheme()
  const picture = useLivingPicture(paperDrawing, { state, level, size, area })
  const lineWidth = pickLineWidth(DRAWING_SIDES[size])

  const tones = useMemo(
    function mixTonesOfTheme() {
      return mixPaperTones(theme)
    },
    [theme],
  )

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${PAPER_SHEET_SIDE} ${PAPER_SHEET_SIDE}`}
      width="100%"
    >
      <Path d={picture.shadow} fill="#000000" fillOpacity={0.09} />
      {LAYER_NUMBERS.map(function showLayer(number) {
        const layer = picture.layers[number]
        const tone = tones[layer?.tone ?? 0]

        return (
          <Path
            d={layer?.outline ?? ''}
            fill={tone?.paper ?? theme.background}
            key={number}
            stroke={tone?.line ?? theme.border}
            strokeLinejoin="round"
            strokeWidth={lineWidth}
          />
        )
      })}
    </Svg>
  )
}

// About half a point on the screen, in the units of the sheet.
function pickLineWidth(side: number): number {
  return (PAPER_SHEET_SIDE / side) * 0.5
}
