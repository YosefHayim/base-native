import { useId } from 'react'
import Svg, {
  Circle,
  ClipPath,
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
} from 'react-native-svg'

interface MetalProps {
  size: number
  degrees: number
  metal: string
}

interface GroundShadowProps {
  size: number
  widthShare: number
}

// How far the face stands from the middle of the medal, and how wide it looks.
export function readFace(size: number, degrees: number) {
  const angle = (degrees * Math.PI) / 180
  const width = Math.cos(angle)
  const halfThickness = (size * THICKNESS) / 2

  return {
    // Never quite nothing, or the drawing could not be stretched back.
    widthShare: Math.max(Math.abs(width), 0.002),
    shift: halfThickness * Math.sin(angle) * Math.sign(width),
    light: Math.sin(angle),
  }
}

// The metal without its engraving: the far side, the edge and the near face.
export function Metal({ size, degrees, metal }: MetalProps) {
  // A paint address breaks on the colons that useId puts in.
  const id = useId().replaceAll(':', '')
  const sheenId = `turning-medal-sheen-${id}`
  const edgeId = `turning-medal-edge-${id}`
  const bodyId = `turning-medal-body-${id}`

  const { widthShare, shift, light } = readFace(size, degrees)
  const middle = size / 2
  const radius = middle - 2 - (size * THICKNESS) / 2
  const across = radius * widthShare
  const top = middle - radius
  const edgeLeft = middle - Math.abs(shift)
  const edgeWidth = Math.abs(shift) * 2
  // The light stays where it is, so it runs over the metal as that turns.
  const sheenMiddle = middle - light * radius * 1.6

  return (
    <Svg height={size} viewBox={`0 0 ${size} ${size}`} width={size}>
      <Defs>
        <LinearGradient
          gradientUnits="userSpaceOnUse"
          id={sheenId}
          x1={sheenMiddle - radius}
          x2={sheenMiddle + radius}
          y1={middle - radius * 0.7}
          y2={middle + radius * 0.7}
        >
          <Stop offset={0} stopColor={SHADE} stopOpacity={0.28} />
          <Stop offset={0.3} stopColor={LIGHT} stopOpacity={0.1} />
          <Stop offset={0.46} stopColor={LIGHT} stopOpacity={0.62} />
          <Stop offset={0.58} stopColor={LIGHT} stopOpacity={0.14} />
          <Stop offset={1} stopColor={SHADE} stopOpacity={0.32} />
        </LinearGradient>

        <LinearGradient id={edgeId} x1={0} x2={0} y1={0} y2={1}>
          <Stop offset={0} stopColor={SHADE} stopOpacity={0.2} />
          <Stop offset={0.3} stopColor={LIGHT} stopOpacity={0.35} />
          <Stop offset={0.55} stopColor={SHADE} stopOpacity={0.3} />
          <Stop offset={1} stopColor={SHADE} stopOpacity={0.6} />
        </LinearGradient>

        <ClipPath id={bodyId}>
          <Ellipse cx={middle - shift} cy={middle} rx={across} ry={radius} />
          <Rect height={radius * 2} width={edgeWidth} x={edgeLeft} y={top} />
        </ClipPath>
      </Defs>

      <G clipPath={`url(#${bodyId})`}>
        <Rect fill={metal} height={size} width={size} />
        <Rect fill={`url(#${edgeId})`} height={size} width={size} />
        <Path
          d={drawNotches(size)}
          stroke={SHADE}
          strokeOpacity={0.28}
          strokeWidth={0.8}
        />
      </G>

      <G
        transform={`translate(${middle + shift} ${middle}) scale(${widthShare} 1)`}
      >
        <Circle fill={metal} r={radius} />
        <G
          transform={`scale(${1 / widthShare} 1) translate(${-middle - shift} ${-middle})`}
        >
          <Ellipse
            cx={middle + shift}
            cy={middle}
            fill={`url(#${sheenId})`}
            rx={across}
            ry={radius}
          />
        </G>

        <Circle
          fill="none"
          r={radius - 1}
          stroke={LIGHT}
          strokeOpacity={0.55}
          strokeWidth={1.4}
        />
        <Circle
          fill="none"
          r={radius * 0.88}
          stroke={SHADE}
          strokeOpacity={0.35}
          strokeWidth={1.2}
        />
        <Circle
          fill="none"
          r={radius * 0.88 - 1.4}
          stroke={LIGHT}
          strokeOpacity={0.5}
          strokeWidth={1.2}
        />
        <Circle
          fill="none"
          r={radius * 0.8}
          stroke={SHADE}
          strokeDasharray={[0, (Math.PI * 2 * radius * 0.8) / BEAD_COUNT]}
          strokeLinecap="round"
          strokeOpacity={0.4}
          strokeWidth={size * 0.014}
        />
      </G>
    </Svg>
  )
}

// On the ground below, as wide as the medal looks from here.
export function GroundShadow({ size, widthShare }: GroundShadowProps) {
  const shadowId = `turning-medal-shadow-${useId().replaceAll(':', '')}`
  const height = size * 0.07
  const across = size * (0.05 + widthShare * 0.32)

  return (
    <Svg height={height} viewBox={`0 0 ${size} ${height}`} width={size}>
      <Defs>
        <RadialGradient id={shadowId}>
          <Stop offset={0} stopColor={SHADE} stopOpacity={0.3} />
          <Stop offset={1} stopColor={SHADE} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Ellipse
        cx={size / 2}
        cy={height / 2}
        fill={`url(#${shadowId})`}
        rx={across}
        ry={height / 2}
      />
    </Svg>
  )
}

// The fine lines that are milled into the edge of a coin.
function drawNotches(size: number): string {
  const notches: string[] = []

  for (let down = 3; down < size; down += size / 56) {
    notches.push(`M0 ${Math.round(down * 10) / 10}H${size}`)
  }

  return notches.join('')
}

const THICKNESS = 0.075
const BEAD_COUNT = 56
// Light and shade on the metal. The metal itself is a color of the design.
const LIGHT = '#ffffff'
const SHADE = '#000000'
