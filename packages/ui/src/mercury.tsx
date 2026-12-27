import { useId } from 'react'
import Svg, { ClipPath, Defs, G, Path } from 'react-native-svg'

import {
  createPuddle,
  drawPuddle,
  movePuddle,
  SHEET_SIDE,
} from './mercury-drops'
import { SHADES } from './mercury-metal'
import { useTheme } from './theme-provider'
import { useLivingPicture } from './use-living-picture'
import {
  type DrawingProps,
  VoiceDrawingFrame,
  type VoiceDrawingProps,
} from './voice-drawing'

export type { VoiceOrbSize } from './voice-drawing'
export type { VoiceOrbState } from './voice-orb-motion'

const metalDrawing = {
  createScene: createPuddle,
  moveScene: movePuddle,
  drawScene: drawPuddle,
}

export function Mercury(props: VoiceDrawingProps) {
  return <VoiceDrawingFrame {...props} Drawing={MetalDrawing} />
}

function MetalDrawing({ state, level, size, area }: DrawingProps) {
  const theme = useTheme()
  const edgeId = useId()
  const picture = useLivingPicture(metalDrawing, { state, level, size, area })

  return (
    <Svg
      aria-hidden
      height="100%"
      viewBox={`0 0 ${SHEET_SIDE} ${SHEET_SIDE}`}
      width="100%"
    >
      <Defs>
        <ClipPath id={edgeId}>
          <Path d={picture.outline} />
        </ClipPath>
      </Defs>

      {SHADOW_WIDTHS.map(function showShadow(width) {
        return (
          <Path
            d={picture.shadow}
            fill={SHADOW}
            fillOpacity={SHADOW_OPACITY}
            key={width}
            stroke={SHADOW}
            strokeOpacity={SHADOW_OPACITY}
            strokeWidth={width}
          />
        )
      })}

      <Path
        d={picture.outline}
        fill={METAL.dark}
        stroke={theme.mutedForeground}
        strokeWidth={EDGE_WIDTH}
      />

      <G clipPath={`url(#${edgeId})`}>
        {SHADES.map(function showShade({ height, metal, opacity }, shadeIndex) {
          return (
            <Path
              d={picture.shades[shadeIndex] ?? ''}
              fill={METAL[metal]}
              fillOpacity={opacity}
              key={height}
            />
          )
        })}

        <Path d={picture.panes} fill={METAL.light} />
        <Path
          d={picture.outline}
          fill="none"
          stroke={METAL.dark}
          strokeWidth={RIM_WIDTH}
        />
      </G>
    </Svg>
  )
}

// Metal has the same light and dark in every theme.
const METAL = { dark: '#0b0b0d', light: '#ffffff' }
const SHADOW = '#000000'
const SHADOW_OPACITY = 0.026
const SHADOW_WIDTHS = [10, 50, 90, 130, 170, 210]
const EDGE_WIDTH = 10
const RIM_WIDTH = 34
