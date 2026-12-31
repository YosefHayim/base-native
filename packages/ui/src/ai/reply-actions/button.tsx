import { type ReactNode, useEffect, useState } from 'react'
import { Animated, Easing, Pressable, StyleSheet } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'

// A second try goes round once. A thumb rocks like a hand that means it.
export type ActionMove = 'none' | 'turn' | 'rock'

interface ActionButtonProps {
  children: ReactNode
  label: string
  onPress: () => void
  move?: ActionMove
  // Only for a button that stays on, such as a thumb.
  chosen?: boolean
}

interface HoverState {
  pressed: boolean
  hovered?: boolean | undefined
}

export function ActionButton({
  children,
  label,
  onPress,
  move = 'none',
  chosen,
}: ActionButtonProps) {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const [pressCount, setPressCount] = useState(0)
  const progress = useAnimatedValue(0)

  useEffect(
    function answerPress() {
      if (pressCount == 0 || isMotionReduced || move == 'none') {
        return
      }

      progress.setValue(0)

      const answer = Animated.timing(progress, {
        toValue: 1,
        duration: MOVE_MILLISECONDS * timeScale,
        easing: Easing.bezier(0.3, 0, 0.1, 1),
        useNativeDriver: canUseNativeDriver(),
      })

      answer.start()

      return function stopAnswer() {
        answer.stop()
        progress.setValue(0)
      }
    },
    [pressCount, isMotionReduced, move, progress, timeScale],
  )

  function handlePress() {
    setPressCount(pressCount + 1)
    onPress()
  }

  function pickPlateLook({ pressed, hovered = false }: HoverState) {
    return [
      styles.plate,
      hovered && styles.plateTouched,
      pressed && styles.platePressed,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      aria-pressed={chosen}
      aria-selected={chosen == true}
      hitSlop={TOUCH_ROOM}
      onPress={handlePress}
      style={pickPlateLook}
    >
      <Animated.View style={describeMove(move, progress)}>
        {children}
      </Animated.View>
    </Pressable>
  )
}

function describeMove(move: ActionMove, progress: Animated.Value) {
  switch (move) {
    case 'none':
      return null

    case 'turn': {
      const rotate = progress.interpolate({
        inputRange: [0, 1],
        outputRange: ['0deg', '360deg'],
      })

      return { transform: [{ rotate }] }
    }

    case 'rock': {
      const rotate = progress.interpolate({
        inputRange: [0, 0.3, 0.65, 1],
        outputRange: ['0deg', '-18deg', '6deg', '0deg'],
      })
      const scale = progress.interpolate({
        inputRange: [0, 0.3, 1],
        outputRange: [1, 1.14, 1],
      })

      return { transform: [{ rotate }, { scale }] }
    }
  }
}

const MOVE_MILLISECONDS = 560
const TOUCH_ROOM = { top: 8, bottom: 8 }

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    plate: {
      width: design.controlHeight,
      height: design.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
    },
    plateTouched: {
      backgroundColor: design.accent,
    },
    platePressed: {
      backgroundColor: design.secondary,
      transform: [{ scale: 0.94 }],
    },
  })

  return styles
}

prepareStyles(createStyles)
