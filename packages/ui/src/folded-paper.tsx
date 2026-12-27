import { useId, useMemo } from 'react'
import Svg, {
  Defs,
  Ellipse,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'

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
// A shadow is dark in every theme.
const SHADOW = '#000000'

export function FoldedPaper(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={PaperDrawing} shape="square" />
}

function PaperDrawing({ state, level, size, area }: DrawingProps) {
  const theme = useTheme()
  const drawingId = useId()
  const tableId = `folded-paper-table-${drawingId}`
  const shadowId = `folded-paper-shadow-${drawingId}`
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
      <Defs>
        <RadialGradient id={tableId}>
          <Stop offset="0" stopColor={theme.secondary} />
          <Stop offset="0.55" stopColor={theme.secondary} stopOpacity={0.6} />
          <Stop offset="1" stopColor={theme.secondary} stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id={shadowId}>
          <Stop offset="0" stopColor={SHADOW} stopOpacity={0.36} />
          <Stop offset="0.5" stopColor={SHADOW} stopOpacity={0.2} />
          <Stop offset="1" stopColor={SHADOW} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Ellipse
        cx={PAPER_SHEET_SIDE / 2}
        cy={PAPER_SHEET_SIDE * 0.64}
        fill={`url(#${tableId})`}
        rx={PAPER_SHEET_SIDE / 2}
        ry={PAPER_SHEET_SIDE * 0.33}
      />
      <Ellipse
        cx={picture.shadow.x}
        cy={picture.shadow.y}
        fill={`url(#${shadowId})`}
        rx={picture.shadow.halfWidth}
        ry={picture.shadow.halfHeight}
      />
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
