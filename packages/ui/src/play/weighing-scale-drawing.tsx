import { useId } from 'react'
import { StyleSheet, View } from 'react-native'
import Svg, {
  Circle,
  Defs,
  G,
  Line,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from 'react-native-svg'
import { useDesign } from '../design/design-provider'
import { useRightToLeft } from '../hooks/use-right-to-left'

interface ScaleDrawingProps {
  // From -100, down on the start side, to 100.
  tip: number
}

interface ArmProps {
  across: string
  down: number
}

// The beam hangs between the middles of the two pans, whatever the width is.
export function ScaleDrawing({ tip }: ScaleDrawingProps) {
  const design = useDesign()
  const isRightToLeft = useRightToLeft()
  let rightDown = readPanDown(tip, 'end')

  if (isRightToLeft) {
    rightDown = readPanDown(tip, 'start')
  }

  return (
    <View style={styles.drawing}>
      <Svg height={DRAWING_HEIGHT} width="100%">
        <Arm across="25%" down={-rightDown} />
        <Arm across="75%" down={rightDown} />

        <G strokeLinecap="round">
          <Line
            stroke={design.mutedForeground}
            strokeWidth={9}
            x1="25%"
            x2="75%"
            y1={PIVOT_DOWN - rightDown}
            y2={PIVOT_DOWN + rightDown}
          />
          <Line
            stroke={LIGHT}
            strokeOpacity={0.35}
            strokeWidth={1.5}
            x1="25%"
            x2="75%"
            y1={PIVOT_DOWN - 2.5 - rightDown}
            y2={PIVOT_DOWN - 2.5 + rightDown}
          />
        </G>
      </Svg>

      <View style={styles.body}>
        <ScaleBody needleTurn={readNeedleTurn(rightDown)} />
      </View>
    </View>
  )
}

function Arm({ across, down }: ArmProps) {
  const design = useDesign()

  return (
    <G>
      <Line
        stroke={design.mutedForeground}
        strokeWidth={6}
        x1={across}
        x2={across}
        y1={PAN_DOWN + down}
        y2={PIVOT_DOWN + down}
      />
      <Circle
        cx={across}
        cy={PIVOT_DOWN + down}
        fill={design.secondary}
        r={5}
        stroke={design.mutedForeground}
        strokeWidth={2.5}
      />
    </G>
  )
}

function ScaleBody({ needleTurn }: { needleTurn: number }) {
  const design = useDesign()

  // A paint address breaks on the colons that useId puts in.
  const drawingId = useId().replaceAll(':', '')
  const bodyLightId = `scale-body-${drawingId}`

  return (
    <Svg height={BODY_HEIGHT} viewBox="0 0 112 72" width={BODY_WIDTH}>
      <Defs>
        <LinearGradient id={bodyLightId} x1="0" x2="1" y1="0" y2="0">
          <Stop offset="0" stopColor={LIGHT} stopOpacity={0.3} />
          <Stop offset="0.45" stopColor={LIGHT} stopOpacity={0} />
          <Stop offset="1" stopColor={SHADE} stopOpacity={0.16} />
        </LinearGradient>
      </Defs>

      <Path d={BODY} fill={design.secondary} />
      <Path
        d={BODY}
        fill={`url(#${bodyLightId})`}
        stroke={design.foreground}
        strokeOpacity={0.16}
      />
      <Rect
        fill={design.mutedForeground}
        height={6}
        rx={3}
        width={104}
        x={4}
        y={66}
      />

      <Path
        d="M31 46 A25 25 0 0 1 81 46 Z"
        fill={design.background}
        stroke={design.foreground}
        strokeOpacity={0.2}
      />
      {MARK_TURNS.map(function drawMark(turn) {
        return (
          <Path
            d="M56 24V28"
            key={turn}
            stroke={design.mutedForeground}
            strokeLinecap="round"
            strokeWidth={1.25}
            transform={`rotate(${turn}, 56, 44)`}
          />
        )
      })}
      <Path
        d="M56 44V25.5"
        stroke={design.primary}
        strokeLinecap="round"
        strokeWidth={2.25}
        transform={`rotate(${needleTurn}, 56, 44)`}
      />

      <Circle cx={56} cy={45} fill={design.mutedForeground} r={6} />
      <Circle cx={54.5} cy={43} fill={LIGHT} fillOpacity={0.4} r={1.75} />
    </Svg>
  )
}

// How many pixels a pan hangs below its place on a level scale.
export function readPanDown(tip: number, side: 'start' | 'end'): number {
  const down = roundForPath((tip / 100) * PAN_TRAVEL)

  if (side == 'start') {
    return -down
  }

  return down
}

function readNeedleTurn(rightDown: number): number {
  return roundForPath((rightDown / PAN_TRAVEL) * WIDEST_NEEDLE_TURN)
}

// The server and the browser differ in the last decimals, and pages must match.
function roundForPath(amount: number): number {
  return Math.round(amount * 100) / 100
}

// How far a pan goes down or up when only one side holds something.
export const PAN_TRAVEL = 16

const DRAWING_HEIGHT = 110
const PAN_DOWN = 18
const PIVOT_DOWN = 82
const BODY_WIDTH = 112
const BODY_HEIGHT = 72
const WIDEST_NEEDLE_TURN = 52

// How high the plates of a level scale stand over the table.
export const PAN_HEIGHT = DRAWING_HEIGHT - PAN_DOWN

const BODY = 'M14 70 C14 30 30 2 56 2 C82 2 98 30 98 70 Z'
const MARK_TURNS = [-52, -26, 0, 26, 52]

// Light and shade on metal stay white and black in both themes.
const LIGHT = '#ffffff'
const SHADE = '#000000'

const styles = StyleSheet.create({
  drawing: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    height: DRAWING_HEIGHT,
    pointerEvents: 'none',
  },
  body: {
    position: 'absolute',
    bottom: 0,
    start: 0,
    end: 0,
    alignItems: 'center',
  },
})
