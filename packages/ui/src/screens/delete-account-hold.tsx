import { useRef, useState } from 'react'
import {
  ActivityIndicator,
  Animated,
  Easing,
  type LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../design/design-provider'
import { Announcement } from '../device/announcement'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { Text } from '../words-and-labels/text/text'

export interface DeleteHoldWords {
  hold: string
  // After a press that was too short.
  keepHolding: string
  // A screen reader cannot hold, so it presses twice.
  pressAgain: string
}

interface DeleteHoldButtonProps {
  words: DeleteHoldWords
  // From 0, untouched, to 1, held long enough. The screen counts down with it.
  progress: Animated.Value
  isWaiting: boolean
  onHeld: () => void
}

type HoldMoment = 'resting' | 'too-short' | 'asking-again'

export function DeleteHoldButton({
  words,
  progress,
  isWaiting,
  onHeld,
}: DeleteHoldButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const timeScale = useTimeScale()

  const [width, setWidth] = useState(0)
  const [moment, setMoment] = useState<HoldMoment>('resting')
  const hasHeldEnough = useRef(false)
  const wasTouched = useRef(false)

  const labels = {
    resting: words.hold,
    'too-short': words.keepHolding,
    'asking-again': words.pressAgain,
  }
  const label = labels[moment]

  let hiddenShift = -width

  if (isRightToLeft) {
    hiddenShift = width
  }

  const plateShift = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [hiddenShift, 0],
  })

  // The words on the plate stand still while the plate moves under them.
  const wordShift = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [-hiddenShift, 0],
  })

  function startHolding() {
    hasHeldEnough.current = false
    wasTouched.current = true

    // Not hurried by reduced motion: the filling shows how long is left.
    const filling = Animated.timing(progress, {
      toValue: 1,
      duration: HOLD_MILLISECONDS,
      easing: Easing.linear,
      useNativeDriver: false,
    })

    filling.start()
  }

  function finishHolding() {
    hasHeldEnough.current = true
    vibrate('warning')
    progress.setValue(1)
    // When the app refuses, the next try starts from the beginning.
    setMoment('resting')
    onHeld()
  }

  function letGo() {
    if (hasHeldEnough.current) {
      return
    }

    const emptying = Animated.timing(progress, {
      toValue: 0,
      duration: 420 * timeScale,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    })

    emptying.start()
  }

  function pressShortly() {
    if (wasTouched.current) {
      wasTouched.current = false
      setMoment('too-short')
      return
    }

    // A press without a touch comes from a screen reader.
    if (moment == 'asking-again') {
      finishHolding()
      return
    }

    setMoment('asking-again')
  }

  function rememberWidth(event: LayoutChangeEvent) {
    setWidth(event.nativeEvent.layout.width)
  }

  return (
    <View>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-busy={isWaiting}
        aria-disabled={isWaiting}
        delayLongPress={HOLD_MILLISECONDS}
        disabled={isWaiting}
        style={styles.button}
        onLayout={rememberWidth}
        onLongPress={finishHolding}
        onPress={pressShortly}
        onPressIn={startHolding}
        onPressOut={letGo}
      >
        <Text numberOfLines={1} style={styles.label}>
          {label}
        </Text>

        {width > 0 && (
          <Animated.View
            aria-hidden={true}
            style={[styles.plate, { transform: [{ translateX: plateShift }] }]}
          >
            <Animated.View
              style={[styles.words, { transform: [{ translateX: wordShift }] }]}
            >
              {isWaiting && (
                <ActivityIndicator color={design.destructiveForeground} />
              )}
              {isWaiting == false && (
                <Text
                  numberOfLines={1}
                  style={[styles.label, styles.plateLabel]}
                >
                  {label}
                </Text>
              )}
            </Animated.View>
          </Animated.View>
        )}
      </Pressable>

      {moment != 'resting' && <Announcement words={label} />}
    </View>
  )
}

// Long enough to read the numbers going down, and to change your mind.
const HOLD_MILLISECONDS = 2400

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    button: {
      height: 52,
      overflow: 'hidden',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
      borderWidth: 1,
      borderColor: design.destructive,
      borderRadius: design.radiusLarge,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      userSelect: 'none',
    },
    label: {
      color: design.destructiveInk,
      fontSize: 16,
      fontWeight: '600',
    },
    plate: {
      ...StyleSheet.absoluteFill,
      overflow: 'hidden',
      backgroundColor: design.destructive,
      pointerEvents: 'none',
    },
    words: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    plateLabel: {
      color: design.destructiveForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
