import { type ReactNode, useMemo, useRef, useState } from 'react'
import {
  Animated,
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/design-provider'
import { useFadeScale, useReducedMotion } from '../hooks/use-reduced-motion'
import { useIsOnScreen } from '../illustrations/illustration-on-screen'
import { GlowLight } from './glow-border-light'
import {
  drawGlowOutline,
  type GlowBox,
  readRoundTime,
} from './glow-border-outline'
import { useGlow } from './glow-border-round'
import { SHINE_ROOM, StillGlow } from './glow-border-strokes'

interface GlowBorderProps {
  // A card, a field, a button: anything with corners.
  children: ReactNode
  // Whether the light runs, such as while something works.
  active?: boolean
  // The light goes around one time whenever `active` turns on.
  once?: boolean
  // After that one time.
  onFinish?: () => void
  color?: string
  // The same corners as the thing inside. More than fits makes a pill.
  radius?: number
  thickness?: number
  style?: StyleProp<ViewStyle>
}

interface RunningLightProps {
  box: GlowBox
  isPaused: boolean
  roundMilliseconds: number
  color: string
  radius: number
  thickness: number
}

// Lies over the border of what is inside, so nothing moves or grows, and every
// background stays as it is.
export function GlowBorder({
  children,
  active = true,
  once = false,
  onFinish,
  color,
  radius,
  thickness = 1.5,
  style,
}: GlowBorderProps) {
  const design = useDesign()
  const fadeScale = useFadeScale()
  const frame = useRef<ViewInstance>(null)
  const isOnScreen = useIsOnScreen(frame)
  const [box, setBox] = useState<GlowBox>({ width: 0, height: 0 })
  const isMeasured = box.width > 0 && box.height > 0

  // The corners change the time too little to notice.
  const roundTime = readRoundTime(2 * (box.width + box.height))
  const roundMilliseconds = roundTime * fadeScale

  const { isPresent, opacity } = useGlow({
    active: active && isMeasured,
    once,
    roundMilliseconds,
    onFinish,
  })

  function rememberBox({ nativeEvent }: LayoutChangeEvent) {
    const { width, height } = nativeEvent.layout

    setBox({ width, height })
  }

  return (
    <View onLayout={rememberBox} ref={frame} style={style}>
      {children}

      {isPresent && (
        <Animated.View
          aria-hidden
          pointerEvents="none"
          style={[styles.light, { opacity }]}
        >
          <RunningLight
            box={box}
            color={color ?? design.primary}
            isPaused={isOnScreen == false}
            radius={radius ?? design.radiusLarge}
            roundMilliseconds={roundMilliseconds}
            thickness={thickness}
          />
        </Animated.View>
      )}
    </View>
  )
}

function RunningLight({
  box,
  color,
  isPaused,
  radius,
  roundMilliseconds,
  thickness,
}: RunningLightProps) {
  const isMotionReduced = useReducedMotion()
  const outline = useMemo(
    function measureOutline() {
      return drawGlowOutline({ ...box, radius, inset: thickness / 2 })
    },
    [box, radius, thickness],
  )

  const line = { box, outline, color, thickness }

  if (isMotionReduced) {
    return <StillGlow {...line} />
  }

  return (
    <GlowLight {...line} isPaused={isPaused} milliseconds={roundMilliseconds} />
  )
}

const styles = StyleSheet.create({
  light: {
    position: 'absolute',
    top: -SHINE_ROOM,
    start: -SHINE_ROOM,
  },
})
