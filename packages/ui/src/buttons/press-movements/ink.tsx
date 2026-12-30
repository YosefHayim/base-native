import {
  type ComponentRef,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Animated, StyleSheet, View } from 'react-native'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import type { PressMovementProps } from './press-movement'

// A circle of color grows from the spot that was touched and fades away. A press
// from the keyboard starts in the middle.
export function Ink({
  children,
  plate,
  isPressed,
  isDisabled,
  touch,
}: PressMovementProps) {
  const node = useRef<ComponentRef<typeof View>>(null)
  const [width, setWidth] = useState(0)
  const spread = useAnimatedValue(0)
  const strength = useAnimatedValue(0)
  const timeScale = useTimeScale()

  useLayoutEffect(
    function measureBeforeSpreading() {
      if (isPressed) {
        const frame = node.current?.getBoundingClientRect()

        setWidth(frame?.width ?? 0)
      }
    },
    [isPressed],
  )

  useEffect(
    function spreadWhilePressed() {
      const useNativeDriver = canUseNativeDriver()

      if (isPressed == false) {
        const fading = Animated.timing(strength, {
          toValue: 0,
          delay: FADE_DELAY_MILLISECONDS * timeScale,
          duration: FADE_MILLISECONDS * timeScale,
          useNativeDriver,
        })

        fading.start()
        return
      }

      spread.setValue(0)
      strength.setValue(INK_OPACITY)

      const spreading = Animated.timing(spread, {
        toValue: 1,
        duration: SPREAD_MILLISECONDS * timeScale,
        useNativeDriver,
      })

      spreading.start()
    },
    [isPressed, spread, strength, timeScale],
  )

  // Wide enough to cover the plate from any of its corners.
  const radius = Math.max(width, plate.height) * 1.1
  const across = touch?.across ?? width / 2
  const down = (touch?.down ?? 0.5) * plate.height

  return (
    <View
      ref={node}
      style={[plate.look, isDisabled && plate.disabledLook, styles.clipped]}
    >
      {width > 0 && (
        <Animated.View
          aria-hidden={true}
          pointerEvents="none"
          style={[
            styles.drop,
            {
              start: across - radius,
              top: down - radius,
              width: radius * 2,
              height: radius * 2,
              borderRadius: radius,
              backgroundColor: plate.labelColor,
              opacity: strength,
              transform: [{ scale: spread }],
            },
          ]}
        />
      )}
      {children}
    </View>
  )
}

const INK_OPACITY = 0.2
const SPREAD_MILLISECONDS = 480
const FADE_MILLISECONDS = 420
const FADE_DELAY_MILLISECONDS = 160

const styles = StyleSheet.create({
  clipped: {
    overflow: 'hidden',
  },
  drop: {
    position: 'absolute',
  },
})
