import { useId } from 'react'
import Svg, { Circle, ClipPath, Defs, G, Path, Rect } from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { PEG_ACROSS, PEG_DOWN, type RopeShape } from './price-tug-rope'

export interface DyedPart {
  startShare: number
  endShare: number
}

interface RopeDrawingProps {
  shape: RopeShape
  width: number
  height: number
  dyedPart: DyedPart | null
}

interface RopeStrokesProps {
  path: string
  color: string
}

interface PegProps {
  across: number
}

interface KnotProps {
  across: number
  down: number
  color: string
}

export function RopeDrawing({
  shape,
  width,
  height,
  dyedPart,
}: RopeDrawingProps) {
  const design = useDesign()
  const clipId = useId().split(':').join('')
  const { knot, path } = shape

  return (
    <Svg
      height="100%"
      preserveAspectRatio="none"
      viewBox={`0 0 ${width} ${height}`}
      width="100%"
    >
      <G fill="none" stroke={SHADE} transform="translate(0 6)">
        <Path d={path} strokeOpacity={0.03} strokeWidth={ROPE_WIDTH + 4} />
        <Path d={path} strokeOpacity={0.05} strokeWidth={ROPE_WIDTH - 1} />
      </G>

      <RopeStrokes color={design.switchTrack} path={path} />

      {dyedPart != null && (
        <G>
          <Defs>
            <ClipPath id={clipId}>
              <Rect
                height={height}
                width={(dyedPart.endShare - dyedPart.startShare) * width}
                x={dyedPart.startShare * width}
                y={0}
              />
            </ClipPath>
          </Defs>
          <G clipPath={`url(#${clipId})`}>
            <RopeStrokes color={design.primary} path={path} />
          </G>
        </G>
      )}

      <Peg across={PEG_ACROSS} />
      <Peg across={width - PEG_ACROSS} />
      <Knot across={knot.across} color={design.switchTrack} down={knot.down} />
    </Svg>
  )
}

// Three rows of short dashes, each a little further, read as twisted strands.
function RopeStrokes({ path, color }: RopeStrokesProps) {
  return (
    <G fill="none">
      <Path d={path} stroke={color} strokeWidth={ROPE_WIDTH} />
      <Path
        d={path}
        stroke={SHADE}
        strokeOpacity={0.3}
        strokeWidth={ROPE_WIDTH}
      />
      <Path d={path} stroke={color} strokeWidth={ROPE_WIDTH - 1.2} />
      <Path
        d={path}
        stroke={LIGHT}
        strokeOpacity={0.35}
        strokeWidth={1.6}
        transform="translate(0 -1.4)"
      />

      {STRANDS.map(function drawStrand({ down, dashOffset }) {
        return (
          <G key={down} strokeWidth={2.1} transform={`translate(0 ${down})`}>
            <Path
              d={path}
              stroke={SHADE}
              strokeDasharray={[1.3, 3.7]}
              strokeDashoffset={dashOffset}
              strokeOpacity={0.26}
            />
            <Path
              d={path}
              stroke={LIGHT}
              strokeDasharray={[1.5, 3.5]}
              strokeDashoffset={dashOffset + 2.5}
              strokeOpacity={0.22}
            />
          </G>
        )
      })}
    </G>
  )
}

function Peg({ across }: PegProps) {
  const design = useDesign()

  return (
    <G transform={`translate(${across} ${PEG_DOWN})`}>
      <Circle cy={5} fill={SHADE} fillOpacity={0.07} r={COIL_RADIUS} />
      <Circle fill={design.switchTrack} r={COIL_RADIUS} />
      <Circle fill={SHADE} fillOpacity={0.3} r={COIL_RADIUS} />
      <Circle fill={design.switchTrack} r={COIL_RADIUS - 0.6} />
      <Circle
        fill="none"
        r={COIL_RADIUS - 3}
        stroke={SHADE}
        strokeDasharray={[1.3, 3.41]}
        strokeOpacity={0.26}
        strokeWidth={4.8}
      />
      <Circle fill={SHADE} fillOpacity={0.35} r={PEG_RADIUS + 0.8} />
      <Circle fill={design.mutedForeground} r={PEG_RADIUS} />
      <Path
        d="M-2.6 -1.6 A3.4 3.4 0 0 1 1.2 -3.1"
        fill="none"
        stroke={LIGHT}
        strokeLinecap="round"
        strokeOpacity={0.6}
        strokeWidth={1.2}
      />
    </G>
  )
}

function Knot({ across, down, color }: KnotProps) {
  return (
    <G transform={`translate(${across} ${down})`}>
      {KNOT_TURNS.map(function drawTurn(turn) {
        return (
          <G fill="none" key={turn} strokeLinecap="round">
            <Path d={turn} stroke={color} strokeWidth={6} />
            <Path d={turn} stroke={SHADE} strokeOpacity={0.4} strokeWidth={6} />
            <Path d={turn} stroke={color} strokeWidth={4.6} />
            <Path
              d={turn}
              stroke={LIGHT}
              strokeOpacity={0.45}
              strokeWidth={1.4}
              transform="translate(-0.8 -0.6)"
            />
          </G>
        )
      })}
    </G>
  )
}

const ROPE_WIDTH = 6.5
const COIL_RADIUS = 10.5
const PEG_RADIUS = 5

// Light and shade on a real rope stay white and black in both themes.
const LIGHT = '#ffffff'
const SHADE = '#000000'

const STRANDS = [
  { down: -2, dashOffset: 0 },
  { down: 0, dashOffset: 1.2 },
  { down: 2, dashOffset: 2.4 },
]

const KNOT_TURNS = [
  'M6 -4 Q8 0 5 4.5',
  'M-6 -4.5 Q-8 0 -5 4',
  'M-3.5 5.5 Q-1 1 3.5 -5.5',
]
