import { type ReactNode, useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  LinearGradient,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

import type { AskedGlow } from './social-button-glow'

export type BrandLights = readonly [string, ...string[]]

// What every loading effect is told about the button it plays on.
export interface LoadingSceneProps {
  width: number
  height: number
  radius: number
  paint: LoadingPaint
  glow: AskedGlow
  // The logo and the words together, and the middle of them from the left.
  contentWidth: number
  contentMiddle: number
}

export interface LoadingPaint {
  plate: string
  border: string
  ink: string
  // Laid over the plate in small amounts. It never makes the words harder to
  // read.
  shade: string
  // For a thin bright detail that must stand out from the plate.
  accent: string
  // The colors of the logo, in the order they have there.
  lights: BrandLights
}

interface PlateCoverProps {
  color: string
  inset: number
  radius: number
}

interface SoftSpotProps {
  color: string
  radius: number
}

export interface LightStop {
  at: number
  strength: number
}

interface LightBandProps {
  color: string
  width: number
  height: number
  stops: readonly LightStop[]
}

interface PlateSurfaceProps {
  children: ReactNode
  paint: LoadingPaint
  radius: number
}

// The plate again, border and all, for an effect that plays inside it.
export function PlateSurface({ children, paint, radius }: PlateSurfaceProps) {
  const plateLook = { borderRadius: radius, backgroundColor: paint.plate }
  const borderLook = { borderRadius: radius, borderColor: paint.border }

  return (
    <View style={[styles.surface, plateLook]}>
      <View style={[styles.border, borderLook]} />
      {children}
    </View>
  )
}

// Hides what moves behind it, so only the rim and the glow beyond stay visible.
export function PlateCover({ color, inset, radius }: PlateCoverProps) {
  const place = {
    top: inset,
    bottom: inset,
    start: inset,
    end: inset,
    borderRadius: Math.max(0, radius - inset),
    backgroundColor: color,
  }

  return <View style={[styles.layer, place]} />
}

export function SoftSpot({ color, radius }: SoftSpotProps) {
  const spotId = usePaintId()

  return (
    <Svg height={radius * 2} width={radius * 2}>
      <Defs>
        <RadialGradient id={spotId}>
          <Stop offset="0" stopColor={color} stopOpacity={1} />
          <Stop offset="0.35" stopColor={color} stopOpacity={0.72} />
          <Stop offset="0.7" stopColor={color} stopOpacity={0.2} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Circle cx={radius} cy={radius} fill={`url(#${spotId})`} r={radius} />
    </Svg>
  )
}

export function LightBand({ color, width, height, stops }: LightBandProps) {
  const bandId = usePaintId()

  function showStop({ at, strength }: LightStop) {
    return (
      <Stop key={at} offset={at} stopColor={color} stopOpacity={strength} />
    )
  }

  return (
    <Svg height={height} width={width}>
      <Defs>
        <LinearGradient id={bandId} x1="0" x2="1" y1="0" y2="0">
          {stops.map(showStop)}
        </LinearGradient>
      </Defs>

      <Rect fill={`url(#${bandId})`} height={height} width={width} />
    </Svg>
  )
}

// A logo with one color gives that color every time.
export function pickLight(lights: BrandLights, place: number): string {
  return lights[place % lights.length] ?? lights[0]
}

// A paint address breaks on the colons that useId puts in.
export function usePaintId(): string {
  return useId().replaceAll(':', '')
}

const styles = StyleSheet.create({
  layer: {
    position: 'absolute',
  },
  surface: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  border: {
    ...StyleSheet.absoluteFill,
    borderWidth: 1,
  },
})
