import Svg, { Circle, G, Path, Rect } from 'react-native-svg'

import type { AvatarColors } from './avatar-drawing-colors'
import { pickTrait } from './avatar-traits'

interface SignalDrawingProps {
  personName: string
  colors: AvatarColors
}

export function SignalDrawing({ personName, colors }: SignalDrawingProps) {
  const signal = readSignal(personName)
  const paint = pickSignalPaint(signal.tone, colors)

  return (
    <Svg height="100%" viewBox="0 0 96 96" width="100%">
      <Rect fill={paint.background} height={96} width={96} />
      <SignalFigure paint={paint} signal={signal} />
    </Svg>
  )
}

const SIGNAL_SHAPES = ['waves', 'ripple', 'voice', 'record'] as const

const SIGNAL_TONES = ['pale', 'deep'] as const

type SignalTone = (typeof SIGNAL_TONES)[number]

interface Signal {
  shape: (typeof SIGNAL_SHAPES)[number]
  tone: SignalTone
  // Swells of a wave or a voice, lobes of a ripple, spread of a record's arcs.
  beats: number
  // In eighths of a full turn.
  heading: number
  isStrong: boolean
  // Which line, counted from 0, takes the accent color.
  accentStep: number
}

export function readSignal(personName: string): Signal {
  function pickNumber(trait: string, choiceCount: number) {
    return pickTrait({ personName, trait, choiceCount })
  }

  const shapeNumber = pickNumber('signal shape', SIGNAL_SHAPES.length)
  const toneNumber = pickNumber('signal tone', SIGNAL_TONES.length)

  return {
    shape: SIGNAL_SHAPES[shapeNumber] ?? 'waves',
    tone: SIGNAL_TONES[toneNumber] ?? 'pale',
    beats: pickNumber('signal beats', 4) + 3,
    heading: pickNumber('signal heading', 8),
    isStrong: pickNumber('signal strength', 2) == 1,
    accentStep: pickNumber('signal accent', 3),
  }
}

interface SignalPaint {
  background: string
  line: string
  accent: string
}

function pickSignalPaint(tone: SignalTone, colors: AvatarColors): SignalPaint {
  if (tone == 'deep') {
    return { background: colors.main, line: colors.light, accent: colors.ink }
  }

  return { background: colors.ground, line: colors.main, accent: colors.ink }
}

interface SignalFigureProps {
  signal: Signal
  paint: SignalPaint
}

function SignalFigure({ signal, paint }: SignalFigureProps) {
  switch (signal.shape) {
    case 'waves':
      return <Waves paint={paint} signal={signal} />

    case 'ripple':
      return <Ripple paint={paint} signal={signal} />

    case 'voice':
      return <Voice paint={paint} signal={signal} />

    case 'record':
      return <RecordArcs paint={paint} signal={signal} />
  }
}

// Five lines that together fill a round shape, with empty ground around it.
function Waves({ signal, paint }: SignalFigureProps) {
  let height = 3

  if (signal.isStrong) {
    height = 5
  }

  const degrees = (signal.heading % 4) * 45
  // Lines side by side swell together or drift apart.
  let drift = 0.3

  if (signal.heading >= 4) {
    drift = 0.9
  }

  return (
    <G transform={`rotate(${degrees} 48 48)`}>
      {[22, 35, 48, 61, 74].map(function drawLine(level, position) {
        const path = traceWave({
          level,
          height,
          swells: signal.beats / 2,
          shift: position * drift,
        })
        // The accent stays on one of the three middle lines, the long ones.
        let color = paint.line

        if (position == signal.accentStep + 1) {
          color = paint.accent
        }

        return (
          <Path
            d={path}
            fill="none"
            key={level}
            stroke={color}
            strokeLinecap="round"
            strokeWidth={4.5}
          />
        )
      })}
    </G>
  )
}

// Rings that crowd to one side, like a drop seen at an angle.
function Ripple({ signal, paint }: SignalFigureProps) {
  const heading = (signal.heading * Math.PI) / 4
  let depth = 0.03
  let step = 3

  if (signal.isStrong) {
    depth = 0.06
    step = 4.5
  }

  const drop = findPoint({ angle: heading, reach: step * 2.5 })

  return (
    <G>
      {[35, 24, 13].map(function drawRing(radius, position) {
        const center = findPoint({ angle: heading, reach: step * position })
        const path = traceRing({
          center,
          radius,
          depth,
          lobes: signal.beats - 1,
          turn: heading,
        })
        const color = pickLineColor({ position, signal, paint })

        return (
          <Path
            d={path}
            fill="none"
            key={radius}
            stroke={color}
            strokeWidth={4.5}
          />
        )
      })}
      <Circle cx={drop.across} cy={drop.down} fill={paint.line} r={4} />
    </G>
  )
}

// A circle of bars whose lengths rise and fall like a spoken word.
function Voice({ signal, paint }: SignalFigureProps) {
  const turn = (signal.heading * Math.PI) / 4
  let loudness = 9

  if (signal.isStrong) {
    loudness = 13
  }

  const accentBar = (signal.accentStep * 5 + signal.heading) % 16
  const bars = Array.from({ length: 16 }, function traceBar(_, step) {
    const angle = (step / 16) * Math.PI * 2
    let swell = Math.abs(Math.sin((signal.beats * angle) / 2 + turn))

    // At full length, so the one accent never shrinks to a crumb.
    if (step == accentBar) {
      swell = 1
    }

    const inner = findPoint({ angle, reach: 22 })
    const outer = findPoint({ angle, reach: 26 + loudness * swell })

    return traceLine([inner, outer])
  })
  const quietBars = bars.filter(function isWithoutAccent(_, step) {
    return step != accentBar
  })
  const accentBars = bars.filter(function isAccent(_, step) {
    return step == accentBar
  })

  return (
    <G>
      <Path
        d={quietBars.join(' ')}
        stroke={paint.line}
        strokeLinecap="round"
        strokeWidth={4.5}
      />
      <Path
        d={accentBars.join(' ')}
        stroke={paint.accent}
        strokeLinecap="round"
        strokeWidth={4.5}
      />
      <Circle cx={48} cy={48} fill={paint.line} r={9} />
    </G>
  )
}

// Grooves of different lengths around one middle.
function RecordArcs({ signal, paint }: SignalFigureProps) {
  let shortestTurns = 0.4

  if (signal.isStrong) {
    shortestTurns = 0.55
  }

  return (
    <G>
      {[35, 25, 15].map(function drawArc(radius, position) {
        // Both are shares of a full turn.
        const start = signal.heading / 8 + (position * signal.beats) / 11
        const length = shortestTurns + ((position * signal.beats) % 4) / 12
        const path = traceArc({ radius, start, length })
        const color = pickLineColor({ position, signal, paint })

        return (
          <Path
            d={path}
            fill="none"
            key={radius}
            stroke={color}
            strokeLinecap="round"
            strokeWidth={5}
          />
        )
      })}
      <Circle cx={48} cy={48} fill={paint.line} r={5} />
    </G>
  )
}

interface LinePlace {
  position: number
  signal: Signal
  paint: SignalPaint
}

function pickLineColor({ position, signal, paint }: LinePlace) {
  if (position == signal.accentStep) {
    return paint.accent
  }

  return paint.line
}

interface Point {
  across: number
  down: number
}

interface PlaceAroundMiddle {
  angle: number
  reach: number
}

function findPoint({ angle, reach }: PlaceAroundMiddle): Point {
  return {
    across: 48 + reach * Math.cos(angle),
    down: 48 + reach * Math.sin(angle),
  }
}

// In an svg path, M moves the pen to a point and each L draws a line to one.
function traceLine(points: Point[]) {
  const places = points.map(function writePlace({ across, down }) {
    return `${across.toFixed(1)} ${down.toFixed(1)}`
  })

  return `M ${places.join(' L ')}`
}

interface Ring {
  center: Point
  radius: number
  depth: number
  lobes: number
  turn: number
}

function traceRing({ center, radius, depth, lobes, turn }: Ring) {
  // The last point is the first one again, which closes the ring.
  const points = Array.from({ length: 97 }, function placePoint(_, step) {
    const angle = (step / 96) * Math.PI * 2
    const reach = radius * (1 + depth * Math.cos(lobes * angle + turn))

    return {
      across: center.across + reach * Math.cos(angle),
      down: center.down + reach * Math.sin(angle),
    }
  })

  return traceLine(points)
}

interface Arc {
  radius: number
  start: number
  length: number
}

function traceArc({ radius, start, length }: Arc) {
  const points = Array.from({ length: 49 }, function placePoint(_, step) {
    const turns = start + (length * step) / 48

    return findPoint({ angle: turns * Math.PI * 2, reach: radius })
  })

  return traceLine(points)
}

interface WaveLine {
  level: number
  height: number
  swells: number
  shift: number
}

function traceWave({ level, height, swells, shift }: WaveLine) {
  // How far a circle of radius 36 reaches sideways at this level.
  const halfWidth = Math.sqrt(36 ** 2 - (level - 48) ** 2)
  const points = Array.from({ length: 33 }, function placePoint(_, step) {
    const across = 48 - halfWidth + (halfWidth * step) / 16
    const angle = (across / 72) * Math.PI * 2 * swells + shift

    return { across, down: level + height * Math.sin(angle) }
  })

  return traceLine(points)
}
