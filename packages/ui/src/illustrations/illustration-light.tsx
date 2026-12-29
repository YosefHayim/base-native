import { useId } from 'react'
import {
  Defs,
  Ellipse,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'

// Light and shade are white and black in every design. What they fall on
// follows the design.
export const LIGHT = '#ffffff'
export const SHADE = '#000000'

type LightDirection = 'slant' | 'down' | 'across' | 'round'

interface SurfaceProps {
  path: string
  color?: string
  // From the lit side to the far side, evenly spread. Above zero it is light,
  // below zero shade, and 1 would be pure white.
  light?: readonly number[]
  direction?: LightDirection
}

interface LightLayerProps {
  path: string
  color: string
  strengths: readonly number[]
  direction: LightDirection
}

interface GlowProps {
  x: number
  y: number
  radiusX: number
  radiusY?: number
  color?: string
  strength: number
  // The share of the radius that stays empty, for a glow around something.
  hollow?: number
}

interface GroundShadowProps {
  path: string
  strength?: number
}

// One face of a thing: its own color, with light falling on it.
export function Surface({
  path,
  color,
  light = [],
  direction = 'slant',
}: SurfaceProps) {
  const lightStrengths = light.map(function keepLight(strength) {
    return Math.max(strength, 0)
  })

  const shadeStrengths = light.map(function keepShade(strength) {
    return Math.max(-strength, 0)
  })

  return (
    <>
      {color != null && <Path d={path} fill={color} />}

      <LightLayer
        color={LIGHT}
        direction={direction}
        path={path}
        strengths={lightStrengths}
      />

      <LightLayer
        color={SHADE}
        direction={direction}
        path={path}
        strengths={shadeStrengths}
      />
    </>
  )
}

function LightLayer({ path, color, strengths, direction }: LightLayerProps) {
  const lightId = useLightId()
  const isInvisible = strengths.every(function isNothing(strength) {
    return strength == 0
  })

  if (isInvisible) {
    return null
  }

  const stops = strengths.map(function insertStop(strength, place) {
    const offset = place / (strengths.length - 1)

    return (
      <Stop
        key={offset}
        offset={offset}
        stopColor={color}
        stopOpacity={strength}
      />
    )
  })

  return (
    <>
      <Defs>
        {direction == 'round' && (
          <RadialGradient cx="0.32" cy="0.24" id={lightId} r="0.7">
            {stops}
          </RadialGradient>
        )}

        {direction != 'round' && (
          <LinearGradient id={lightId} {...pickEnds(direction)}>
            {stops}
          </LinearGradient>
        )}
      </Defs>

      <Path d={path} fill={`url(#${lightId})`} />
    </>
  )
}

function pickEnds(direction: Exclude<LightDirection, 'round'>) {
  switch (direction) {
    case 'slant':
      return { x1: '0', y1: '0', x2: '1', y2: '1' }

    case 'down':
      return { x1: '0', y1: '0', x2: '0', y2: '1' }

    case 'across':
      return { x1: '0', y1: '0', x2: '1', y2: '0' }
  }
}

// Light or shade that thins out from its middle.
export function Glow({
  x,
  y,
  radiusX,
  radiusY = radiusX,
  color = SHADE,
  strength,
  hollow = 0,
}: GlowProps) {
  const glowId = useLightId()

  return (
    <>
      <Defs>
        <RadialGradient id={glowId}>
          <Stop offset={hollow} stopColor={color} stopOpacity={0} />
          <Stop offset={hollow} stopColor={color} stopOpacity={strength} />
          <Stop offset={1} stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Ellipse
        cx={x}
        cy={y}
        fill={`url(#${glowId})`}
        rx={radiusX}
        ry={radiusY}
      />
    </>
  )
}

// Not every phone can blur a drawing, so the edge is built from thin layers.
export function GroundShadow({ path, strength = 0.2 }: GroundShadowProps) {
  return BLUR_LAYERS.map(function insertLayer(share) {
    return (
      <Path
        key={share}
        d={path}
        fill={SHADE}
        opacity={strength / BLUR_LAYERS.length}
        stroke={SHADE}
        strokeLinejoin="round"
        strokeWidth={BLUR * share}
      />
    )
  })
}

const BLUR = 26

const BLUR_LAYERS = [
  1, 0.93, 0.86, 0.79, 0.72, 0.65, 0.58, 0.51, 0.44, 0.37, 0.3, 0.23, 0.16,
  0.08,
]

function useLightId(): string {
  const drawingId = useId()

  // A paint address breaks on the colons that useId puts in.
  return `scene-light-${drawingId.replaceAll(':', '')}`
}
