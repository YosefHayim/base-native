import type { ReactNode } from 'react'
import Svg, { Path } from 'react-native-svg'

import {
  type GlowBox,
  type GlowOutline,
  type GlowStroke,
  planGlowStrokes,
} from './glow-border-outline'

// Room for the soft shine beside the line. A phone cuts a drawing at its edge.
export const SHINE_ROOM = 8

// What the light that moves is told. How it moves differs on a phone and in a
// browser, so two files take this.
export interface GlowLightProps {
  box: GlowBox
  outline: GlowOutline
  color: string
  thickness: number
  milliseconds: number
  isPaused: boolean
}

export interface GlowLine {
  id: string
  stroke: GlowStroke
  width: number
  opacity: number
}

interface GlowLinesPlan {
  length: number
  thickness: number
  // More strokes make a smoother tail and more work.
  strokeCount: number
}

interface GlowSheetProps {
  box: GlowBox
  children: ReactNode
}

export function GlowSheet({ box, children }: GlowSheetProps) {
  const width = box.width + SHINE_ROOM * 2
  const height = box.height + SHINE_ROOM * 2

  return (
    <Svg
      height={height}
      viewBox={`${-SHINE_ROOM} ${-SHINE_ROOM} ${width} ${height}`}
      width={width}
    >
      {children}
    </Svg>
  )
}

// With less motion nothing runs. The whole border is lit instead.
export function StillGlow({
  box,
  outline,
  color,
  thickness,
}: Pick<GlowLightProps, 'box' | 'outline' | 'color' | 'thickness'>) {
  return (
    <GlowSheet box={box}>
      <Path
        d={outline.path}
        fill="none"
        stroke={color}
        strokeOpacity={STILL_OPACITY}
        strokeWidth={thickness}
      />
    </GlowSheet>
  )
}

// The line itself, and below it the same light wider and much weaker.
export function listGlowLines({
  length,
  thickness,
  strokeCount,
}: GlowLinesPlan): GlowLine[] {
  const shineStrokes = planGlowStrokes(length, Math.round(strokeCount / 3))
  const lineStrokes = planGlowStrokes(length, strokeCount)

  const shine = shineStrokes.map(function widen(stroke, place) {
    return {
      id: `shine-${place}`,
      stroke,
      width: thickness + SHINE_WIDTH * (1 - place / shineStrokes.length),
      opacity: stroke.opacity * SHINE_OPACITY,
    }
  })

  const lines = lineStrokes.map(function keepLine(stroke, place) {
    return {
      id: `line-${place}`,
      stroke,
      width: thickness,
      opacity: stroke.opacity,
    }
  })

  return [...shine, ...lines]
}

const STILL_OPACITY = 0.6
const SHINE_WIDTH = 8
const SHINE_OPACITY = 0.1
