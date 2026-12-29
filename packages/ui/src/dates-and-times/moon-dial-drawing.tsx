import { useId } from 'react'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import {
  findDarkSide,
  type Hemisphere,
  roundForPath,
  writeShadow,
} from './moon-dial-shadow'

interface MoonDialDrawingProps {
  side: number
  moonAngle: number
  hemisphere: Hemisphere
}

interface MoonProps {
  moonAngle: number
  hemisphere: Hemisphere
}

interface SmallMoonProps extends MoonProps {
  placeAngle: number
}

export function MoonDialDrawing({
  side,
  moonAngle,
  hemisphere,
}: MoonDialDrawingProps) {
  const design = useDesign()

  // A paint address breaks on the colons that useId puts in.
  const drawingId = useId().replaceAll(':', '')
  const ringLightId = `moon-ring-${drawingId}`
  const beadLightId = `moon-bead-${drawingId}`
  const bead = placeOnRing(moonAngle, RING_MIDDLE)

  return (
    <Svg height={side} viewBox={VIEW} width={side}>
      <Defs>
        <LinearGradient id={ringLightId} x1="0" x2="0" y1="0" y2="1">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.45} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.14} />
        </LinearGradient>
        <RadialGradient cx="38%" cy="30%" id={beadLightId} r="75%">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.5} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.2} />
        </RadialGradient>
      </Defs>

      <Circle fill={design.secondary} r={RING_RADIUS} />
      <Circle
        fill={`url(#${ringLightId})`}
        r={RING_RADIUS}
        stroke={design.foreground}
        strokeOpacity={0.16}
      />
      <Path
        d={RING_MARKS}
        stroke={design.mutedForeground}
        strokeLinecap="round"
        strokeWidth={1.25}
      />

      {QUARTER_ANGLES.map(function showQuarter(angle) {
        return (
          <SmallMoon
            hemisphere={hemisphere}
            key={angle}
            moonAngle={angle}
            placeAngle={angle}
          />
        )
      })}

      <Circle
        fill={design.viewerBackground}
        r={SKY_RADIUS}
        stroke={design.foreground}
        strokeOpacity={0.3}
      />
      {STARS.map(function showStar({ x, y, size }) {
        return (
          <Circle
            cx={x}
            cy={y}
            fill={design.viewerInk}
            fillOpacity={0.7}
            key={`${x} ${y}`}
            r={size}
          />
        )
      })}

      <Moon hemisphere={hemisphere} moonAngle={moonAngle} />

      <G transform={`translate(${bead.x} ${bead.y})`}>
        <Circle cy={2} fill={SHADE} fillOpacity={0.22} r={BEAD_RADIUS + 1} />
        <Circle fill={design.primary} r={BEAD_RADIUS} />
        <Circle fill={`url(#${beadLightId})`} r={BEAD_RADIUS} />
        <Circle
          fill="none"
          r={BEAD_RADIUS - 0.5}
          stroke={LIGHT}
          strokeOpacity={0.35}
        />
      </G>
    </Svg>
  )
}

function Moon({ moonAngle, hemisphere }: MoonProps) {
  const design = useDesign()
  const drawingId = useId().replaceAll(':', '')
  const discId = `moon-disc-${drawingId}`
  const roundId = `moon-round-${drawingId}`
  const glowId = `moon-glow-${drawingId}`
  const litShare = (1 - Math.cos((moonAngle * Math.PI) / 180)) / 2
  let turn = 0

  if (hemisphere == 'south') {
    turn = 180
  }

  return (
    <G>
      <Defs>
        <ClipPath id={discId}>
          <Circle r={MOON_RADIUS} />
        </ClipPath>
        <RadialGradient cx="50%" cy="50%" id={roundId} r="50%">
          <Stop offset="0.6" stopColor={SHADE} stopOpacity={0} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.34} />
        </RadialGradient>
        <RadialGradient cx="50%" cy="50%" id={glowId} r="50%">
          <Stop offset="0.6" stopColor={LIGHT} stopOpacity={0.3} />
          <Stop offset="1" stopColor={LIGHT} stopOpacity={0} />
        </RadialGradient>
      </Defs>

      <Circle
        fill={`url(#${glowId})`}
        fillOpacity={roundForPath(litShare)}
        r={SKY_RADIUS - 2}
      />

      <G clipPath={`url(#${discId})`}>
        <G transform={`rotate(${turn})`}>
          <Circle fill={design.viewerInk} r={MOON_RADIUS} />
          {SEAS.map(function showSea(sea) {
            return <Path d={sea} fill={SHADE} fillOpacity={0.13} key={sea} />
          })}
          {CRATERS.map(function showCrater({ x, y, size }) {
            return (
              <G key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
                <Circle fill={SHADE} fillOpacity={0.1} r={size} />
                <Circle
                  fill={LIGHT}
                  fillOpacity={0.55}
                  r={roundForPath(size * 0.55)}
                />
              </G>
            )
          })}
        </G>
        <Circle fill={`url(#${roundId})`} r={MOON_RADIUS} />
        <Shadow hemisphere={hemisphere} moonAngle={moonAngle} />
      </G>
    </G>
  )
}

// Light fades over the edge between day and night, so the shadow is laid on in
// thin layers that each end a little further.
function Shadow({ moonAngle, hemisphere }: MoonProps) {
  const design = useDesign()
  const { angle, across } = turnToLeft({ moonAngle, hemisphere })
  const sharpness = Math.sin((angle * Math.PI) / 180)

  return (
    <G transform={`scale(${across} 1)`}>
      {SHADOW_LAYERS.map(function showLayer({ degrees, strength }) {
        const layerAngle = angle + degrees * sharpness

        return (
          <Path
            d={writeShadow({ moonAngle: layerAngle, radius: MOON_RADIUS + 1 })}
            fill={design.viewerBackground}
            fillOpacity={strength}
            key={degrees}
          />
        )
      })}
    </G>
  )
}

function SmallMoon({ placeAngle, moonAngle, hemisphere }: SmallMoonProps) {
  const design = useDesign()
  const place = placeOnRing(placeAngle, RING_MIDDLE)
  const { angle, across } = turnToLeft({ moonAngle, hemisphere })

  return (
    <G transform={`translate(${place.x} ${place.y})`}>
      <Circle fill={design.viewerInk} r={SMALL_MOON_RADIUS} />
      <G transform={`scale(${across} 1)`}>
        <Path
          d={writeShadow({ moonAngle: angle, radius: SMALL_MOON_RADIUS })}
          fill={design.viewerBackground}
        />
      </G>
      <Circle
        fill="none"
        r={SMALL_MOON_RADIUS}
        stroke={design.mutedForeground}
      />
    </G>
  )
}

// The shadow is only drawn on the left. A shrinking moon is the mirror image of
// a growing one.
function turnToLeft({ moonAngle, hemisphere }: MoonProps) {
  let angle = moonAngle
  let across = 1

  if (moonAngle > 180) {
    angle = 360 - moonAngle
  }

  if (findDarkSide({ moonAngle, hemisphere }) == 'right') {
    across = -1
  }

  return { angle, across }
}

// 0 is at the top, and it goes the way of a clock.
function placeOnRing(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180

  return {
    x: roundForPath(Math.sin(radians) * radius),
    y: roundForPath(-Math.cos(radians) * radius),
  }
}

function writeRingMarks(): string {
  const places = [...Array(MARKS_ON_RING).keys()]

  const marks = places.map(function writeRingMark(place) {
    const angle = (place * 360) / MARKS_ON_RING
    const inside = placeOnRing(angle, RING_RADIUS - 9)
    const outside = placeOnRing(angle, RING_RADIUS - 5)

    return `M${inside.x} ${inside.y}L${outside.x} ${outside.y}`
  })

  return marks.join('')
}

const VIEW = '-130 -130 260 260'
const RING_RADIUS = 128
const RING_MIDDLE = 109
const SKY_RADIUS = 94
const MOON_RADIUS = 64
const BEAD_RADIUS = 12
const SMALL_MOON_RADIUS = 6
const MARKS_ON_RING = 60

const QUARTER_ANGLES = [0, 90, 180, 270]
// The thinnest layer reaches furthest into the light.
const SHADOW_LAYERS = [
  { degrees: -11, strength: 0.07 },
  { degrees: -9, strength: 0.1 },
  { degrees: -7, strength: 0.14 },
  { degrees: -5, strength: 0.18 },
  { degrees: -3, strength: 0.22 },
  { degrees: -1, strength: 0.27 },
  { degrees: 1, strength: 0.32 },
  { degrees: 3, strength: 0.36 },
  { degrees: 5, strength: 0.4 },
  { degrees: 7, strength: 0.44 },
]
const RING_MARKS = writeRingMarks()

// Light and shade are the same in every design.
const LIGHT = '#ffffff'
const SHADE = '#000000'

const STARS = [
  { x: -72, y: -38, size: 0.9 },
  { x: -52, y: -66, size: 1.3 },
  { x: 20, y: -82, size: 0.8 },
  { x: 66, y: -52, size: 1.1 },
  { x: 81, y: 12, size: 0.8 },
  { x: 58, y: 61, size: 1.2 },
  { x: -14, y: 80, size: 0.9 },
  { x: -66, y: 50, size: 1.1 },
  { x: -82, y: 8, size: 0.7 },
]

// The dark plains as people in the north see them.
const SEAS = [
  // Oceanus Procellarum with Mare Imbrium.
  'M-20 -46C-36 -44 -47 -30 -52 -14C-57 4 -52 20 -40 26C-31 30 -27 20 -30 11C-32 3 -22 0 -14 -4C-4 -9 0 -20 -3 -32C-5 -41 -11 -47 -20 -46Z',
  // Mare Humorum and Mare Nubium.
  'M-34 30C-28 25 -21 28 -21 35C-21 42 -29 45 -34 41C-38 38 -38 33 -34 30Z',
  'M-15 18C-7 12 3 15 4 23C5 32 -4 39 -12 35C-19 31 -21 23 -15 18Z',
  // Mare Serenitatis, Tranquillitatis and Fecunditatis.
  'M8 -34C17 -38 27 -31 26 -21C25 -13 17 -11 10 -14C2 -18 0 -30 8 -34Z',
  'M17 -13C27 -17 39 -11 40 -1C41 8 32 13 23 10C14 7 9 -9 17 -13Z',
  'M38 8C46 7 52 14 50 23C48 31 41 32 37 26C33 20 32 9 38 8Z',
  // Mare Crisium and Mare Nectaris.
  'M44 -28C50 -30 55 -25 54 -19C53 -14 46 -13 42 -17C39 -21 40 -27 44 -28Z',
  'M24 17C30 15 35 20 33 26C31 31 24 30 22 25C21 21 21 18 24 17Z',
]

const CRATERS = [
  // Tycho, Copernicus, Kepler, Langrenus and a few small ones.
  { x: -6, y: 48, size: 4.5 },
  { x: -20, y: -4, size: 4 },
  { x: -39, y: -3, size: 2.6 },
  { x: 54, y: 8, size: 2.6 },
  { x: 12, y: 42, size: 2.4 },
  { x: 26, y: 48, size: 1.8 },
  { x: 2, y: -52, size: 2 },
  { x: 22, y: 36, size: 1.6 },
]
