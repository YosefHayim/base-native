import { useEffect, useId, useState } from 'react'
import {
  Animated,
  Easing,
  type LayoutChangeEvent,
  StyleSheet,
  View,
} from 'react-native'
import Svg, {
  Defs,
  Ellipse,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Rect,
  Stop,
  Text as SvgText,
} from 'react-native-svg'
import type { ScannedCode } from 'touchmade/code-scanner'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useAnimatedValue } from 'touchmade/parts/use-animated-value'
import { readQrModules } from 'touchmade/qr-code'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import copy from '@/copy/code-scanner.json'

interface CodeScannerSceneProps {
  // The name on the ticket in front of the camera.
  ticket: string | null
  lit?: boolean
}

interface TicketProps {
  name: string
}

export const SCENE_WIDTH = 300
const SCENE_HEIGHT = 400
const PAPER_WIDTH = 176
const PAPER_HEIGHT = 262
const CODE_SIDE = 112
const CODE_TOP = -96
const SLIDE_MILLISECONDS = 520
// Where the ticket starts, as a share of the height of the scene.
const BELOW_SHARE = 0.92
const EVENING_SHADE = 'rgba(12, 14, 26, 0.2)'
const PRINT_FONT = 'system-ui, sans-serif'

// The ticket lies a little turned and leaning, as in a real hand.
const LEAN = { a: 0.966, b: -0.2, c: 0.262, d: 0.95, x: 146, y: 194 }

const qrModules = readQrModules('NIGHT-AT-THE-MUSEUM-4417')

// A drawn picture of a camera: a ticket on the desk at the door.
export function CodeScannerScene({
  ticket,
  lit = false,
}: CodeScannerSceneProps) {
  const drawingId = useId()
  const deskId = `${drawingId}-desk`
  const lampId = `${drawingId}-lamp`
  const cupId = `${drawingId}-cup`

  // What a camera sees is never mirrored.
  return (
    <View dir="ltr" style={styles.scene}>
      <Svg
        height="100%"
        viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
        width="100%"
      >
        <Defs>
          <LinearGradient id={deskId} x1="0" x2="1" y1="0" y2="1">
            <Stop offset="0" stopColor="#8c7a68" />
            <Stop offset="0.5" stopColor="#665849" />
            <Stop offset="1" stopColor="#3f362d" />
          </LinearGradient>
          <RadialGradient cx="0.22" cy="0.12" id={lampId} r="0.9">
            <Stop offset="0" stopColor="#ffe9c9" stopOpacity="0.55" />
            <Stop offset="0.55" stopColor="#ffdcb0" stopOpacity="0.1" />
            <Stop offset="1" stopColor="#ffdcb0" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient cx="0.4" cy="0.35" id={cupId} r="0.7">
            <Stop offset="0" stopColor="#4d3422" />
            <Stop offset="1" stopColor="#2a1c12" />
          </RadialGradient>
        </Defs>

        <Rect
          fill={`url(#${deskId})`}
          height={SCENE_HEIGHT}
          width={SCENE_WIDTH}
        />
        <G fill="none" stroke="#2c241c" strokeOpacity={0.22}>
          <Path d="M-10 74C80 64 190 92 310 70" strokeWidth={1.4} />
          <Path d="M-10 172C70 186 210 158 310 178" strokeWidth={1.4} />
          <Path d="M-10 268C90 254 180 282 310 262" strokeWidth={1.4} />
          <Path d="M-10 344C90 356 200 330 310 350" strokeWidth={1.4} />
          <Path d="M-10 120C110 112 200 134 310 118" strokeWidth={0.8} />
          <Path d="M-10 306C100 314 190 298 310 310" strokeWidth={0.8} />
        </G>

        <Ellipse
          cx={280}
          cy={52}
          fill="#1b140e"
          fillOpacity={0.35}
          rx={62}
          ry={58}
        />
        <Ellipse cx={272} cy={40} fill="#e9e4dc" rx={54} ry={53} />
        <Ellipse cx={272} cy={40} fill="#d3cbbf" rx={46} ry={45} />
        <Ellipse cx={272} cy={41} fill={`url(#${cupId})`} rx={42} ry={41} />

        <Rect
          fill={`url(#${lampId})`}
          height={SCENE_HEIGHT}
          width={SCENE_WIDTH}
        />
      </Svg>

      {ticket != null && <SlidingTicket key={ticket} name={ticket} />}

      {lit == false && <View style={[styles.fill, styles.evening]} />}
    </View>
  )
}

function SlidingTicket({ name }: TicketProps) {
  const isMotionReduced = useReducedMotion()
  const [height, setHeight] = useState(0)
  const way = useAnimatedValue(1)
  const isMeasured = height > 0

  function rememberHeight(event: LayoutChangeEvent) {
    setHeight(event.nativeEvent.layout.height)
  }

  useEffect(
    function slideIn() {
      if (isMeasured == false) {
        return
      }

      const slide = Animated.timing(way, {
        toValue: 0,
        duration: pickSlideMilliseconds(isMotionReduced),
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      slide.start()

      return function stopSliding() {
        slide.stop()
      }
    },
    [isMeasured, isMotionReduced, way],
  )

  // In points: a phone's own animations stop the app on a percentage.
  const translateY = way.interpolate({
    inputRange: [0, 1],
    outputRange: [0, height * BELOW_SHARE],
  })

  return (
    <Animated.View
      onLayout={rememberHeight}
      style={[styles.fill, { transform: [{ translateY }] }]}
    >
      {isMeasured && <TicketPaper name={name} />}
    </Animated.View>
  )
}

function TicketPaper({ name }: TicketProps) {
  const { a, b, c, d, x, y } = LEAN
  const start = -PAPER_WIDTH / 2
  const top = -PAPER_HEIGHT / 2
  const moduleSide = CODE_SIDE / qrModules.side

  return (
    <Svg
      height="100%"
      viewBox={`0 0 ${SCENE_WIDTH} ${SCENE_HEIGHT}`}
      width="100%"
    >
      <G transform={`matrix(${a} ${b} ${c} ${d} ${x} ${y})`}>
        <Rect
          fill="#120d08"
          fillOpacity={0.3}
          height={PAPER_HEIGHT}
          rx={9}
          width={PAPER_WIDTH}
          x={start + 7}
          y={top + 10}
        />
        <Rect
          fill="#f6f2ea"
          height={PAPER_HEIGHT}
          rx={8}
          width={PAPER_WIDTH}
          x={start}
          y={top}
        />
        <Path
          d={drawCode()}
          fill="#1a1a1c"
          transform={`translate(${-CODE_SIDE / 2} ${CODE_TOP}) scale(${moduleSide})`}
        />
        <Path
          d={`M${start + 14} 42H${-start - 14}`}
          stroke="#b9b1a4"
          strokeDasharray="3 4"
          strokeWidth={1.2}
        />
        <SvgText
          fill="#1a1a1c"
          fontFamily={PRINT_FONT}
          fontSize={13}
          fontWeight="700"
          x={start + 16}
          y={67}
        >
          {copy.sceneEvent}
        </SvgText>
        <SvgText
          fill="#6c665c"
          fontFamily={PRINT_FONT}
          fontSize={11}
          x={start + 16}
          y={86}
        >
          {copy.sceneDate}
        </SvgText>
        <SvgText
          fill="#1a1a1c"
          fontFamily={PRINT_FONT}
          fontSize={11}
          fontWeight="600"
          x={start + 16}
          y={112}
        >
          {name}
        </SvgText>
      </G>
    </Svg>
  )
}

function drawCode(): string {
  const squares: string[] = []

  for (const [down, line] of qrModules.dark.entries()) {
    for (const [across, isDark] of line.entries()) {
      if (isDark) {
        squares.push(`M${across} ${down}h1.02v1.02h-1.02z`)
      }
    }
  }

  return squares.join('')
}

// What a camera hands over for this picture, in points of the shown view.
export function findSceneCode(viewWidth: number): ScannedCode {
  const { a, b, c, d, x, y } = LEAN
  const size = viewWidth / SCENE_WIDTH
  const start = -CODE_SIDE / 2
  const end = CODE_SIDE / 2
  const bottom = CODE_TOP + CODE_SIDE

  function place(across: number, down: number) {
    return {
      x: (a * across + c * down + x) * size,
      y: (b * across + d * down + y) * size,
    }
  }

  return {
    cornerPoints: [
      place(start, CODE_TOP),
      place(end, CODE_TOP),
      place(end, bottom),
      place(start, bottom),
    ],
  }
}

function pickSlideMilliseconds(isMotionReduced: boolean) {
  if (isMotionReduced) {
    return 0
  }

  return SLIDE_MILLISECONDS
}

const styles = StyleSheet.create({
  scene: {
    flex: 1,
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    start: 0,
    end: 0,
  },
  evening: {
    backgroundColor: EVENING_SHADE,
  },
})
