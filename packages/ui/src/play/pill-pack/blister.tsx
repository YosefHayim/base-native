import { type ComponentRef, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import { isScreenReaderClick } from '../../buttons/confirm-slider/confirm-slider'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Text } from '../../words-and-labels/text/text'
import {
  BLISTER_WIDTH,
  DomeDent,
  DomeLight,
  Pill,
  readBlisterHeight,
  Socket,
  TornFoil,
} from './drawing'
import type { DoseLook, PillDose } from './rules'

interface BlisterProps {
  dose: PillDose
  look: DoseLook
  spokenName: string
  takeable: boolean
  tabStop: boolean
  domeWidth: number
  onTake: (id: string) => void
  onWalk: (id: string, event: KeyDownEvent) => void
  onFocus: (id: string) => void
  onMount: (id: string, view: ComponentRef<typeof View> | null) => void
}

// The space between two domes belongs to the blisters, so a finger that lands
// there still presses one.
export const DOME_GAP = 3
const HOLD_MILLISECONDS = 450
const FINGER_ROOM = 30

// One number tells the whole story of a blister.
const FULL = 0
const PRESSED_IN = 1
const EMPTY = 2
const STORY = [FULL, PRESSED_IN, 1.4, EMPTY]

export function Blister({
  dose,
  look,
  spokenName,
  takeable,
  tabStop,
  domeWidth,
  onTake,
  onWalk,
  onFocus,
  onMount,
}: BlisterProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const isMotionReduced = useReducedMotion()
  const [heldName, setHeldName] = useState<string>()
  const holdStart = useRef({ pageX: 0, pageY: 0 })
  const latestTake = useRef(onTake)

  // A dose that changes under the finger was not seen, so the hold ends.
  const isHeld = takeable && heldName == spokenName
  const isTaken = look == 'taken'
  const shape = dose.shape ?? 'round'

  const press = useAnimatedValue(readRestingPress(isTaken))

  useEffect(function keepLatestTake() {
    latestTake.current = onTake
  })

  useEffect(
    function takeAfterHold() {
      if (isHeld == false) {
        return
      }

      const holdTimer = setTimeout(function giveWay() {
        setHeldName(undefined)
        latestTake.current(dose.id)
      }, HOLD_MILLISECONDS)

      return function stopHold() {
        clearTimeout(holdTimer)
      }
    },
    [isHeld, dose.id],
  )

  useEffect(
    function movePlastic() {
      if (isMotionReduced) {
        press.setValue(readRestingPress(isTaken))
        return
      }

      if (isHeld) {
        Animated.timing(press, {
          toValue: PRESSED_IN,
          duration: HOLD_MILLISECONDS,
          easing: Easing.out(Easing.quad),
          useNativeDriver: canUseNativeDriver(),
        }).start()
        return
      }

      Animated.spring(press, {
        toValue: readRestingPress(isTaken),
        speed: 16,
        bounciness: 7,
        useNativeDriver: canUseNativeDriver(),
      }).start()
    },
    [isHeld, isTaken, isMotionReduced, press],
  )

  function tell(outputRange: number[]) {
    return press.interpolate({
      inputRange: STORY,
      outputRange,
      extrapolate: 'clamp',
    })
  }

  const pillMove = {
    opacity: tell([1, 1, 0.9, 0]),
    transform: [
      { translateY: tell([0, 1.5, 2, 3]) },
      { scale: tell([1, 0.9, 0.8, 0.6]) },
    ],
  }
  const lightMove = { opacity: tell([1, 0.3, 0.1, 0]) }
  const dentMove = { opacity: tell([0, 1, 0.8, 0]) }
  const tornMove = { opacity: tell([0, 0, 0.8, 1]) }

  function canTakeTouch() {
    return takeable
  }

  function startHold(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent

    holdStart.current = { pageX, pageY }
    setHeldName(spokenName)
  }

  function followFinger(event: GestureResponderEvent) {
    const { pageX, pageY } = event.nativeEvent
    const start = holdStart.current
    const distance = Math.hypot(pageX - start.pageX, pageY - start.pageY)

    if (distance > FINGER_ROOM) {
      letGo()
    }
  }

  function letGo() {
    setHeldName(undefined)
  }

  function takeNow() {
    if (takeable) {
      letGo()
      vibrate('success')
      onTake(dose.id)
    }
  }

  function handleKeyDown(event: KeyDownEvent) {
    const { key, repeat } = event.nativeEvent

    if (key != 'Enter' && key != ' ') {
      onWalk(dose.id, event)
      return
    }

    // The space bar would also scroll the page.
    event.preventDefault()

    if (repeat != true) {
      takeNow()
    }
  }

  function handleWebClick(event: GestureResponderEvent) {
    if (isScreenReaderClick(event.nativeEvent)) {
      takeNow()
    }
  }

  function noteFocus() {
    onFocus(dose.id)
  }

  function rememberView(view: ComponentRef<typeof View> | null) {
    onMount(dose.id, view)
  }

  const webClicks = { onClick: handleWebClick }
  const domeSize = {
    maxWidth: domeWidth,
    aspectRatio: BLISTER_WIDTH / readBlisterHeight(shape),
  }

  let tabIndex: 0 | -1 = -1

  if (tabStop) {
    tabIndex = 0
  }

  return (
    <View
      ref={rememberView}
      accessibilityActions={[{ name: 'activate' }]}
      accessibilityLabel={spokenName}
      accessibilityRole="button"
      // With aria-disabled, the arrow keys couldn't reach a taken pill in the
      // browser of an Expo 58 app. Its name already says that it is taken.
      accessibilityState={{ disabled: takeable == false }}
      accessible={true}
      onAccessibilityAction={takeNow}
      onBlur={letGo}
      onFocus={noteFocus}
      onKeyDown={handleKeyDown}
      onMoveShouldSetResponder={neverTakeTouch}
      onResponderGrant={startHold}
      onResponderMove={followFinger}
      onResponderRelease={letGo}
      onResponderTerminate={letGo}
      onResponderTerminationRequest={giveTouchToScrolling}
      onStartShouldSetResponder={canTakeTouch}
      style={[styles.cell, takeable && styles.takeable]}
      tabIndex={tabIndex}
      {...(Platform.OS == 'web' && webClicks)}
    >
      <View style={[styles.dome, domeSize]}>
        <Socket look={look} shape={shape} />

        <Animated.View style={[styles.layer, tornMove]}>
          <TornFoil id={dose.id} shape={shape} />
        </Animated.View>

        <Animated.View style={[styles.layer, pillMove]}>
          <Pill color={dose.color} shape={shape} />
        </Animated.View>

        <Animated.View style={[styles.layer, dentMove]}>
          <DomeDent shape={shape} />
        </Animated.View>

        <Animated.View style={[styles.layer, lightMove]}>
          <DomeLight shape={shape} />
        </Animated.View>
      </View>

      <Text
        numberOfLines={1}
        style={[styles.label, look == 'due' && styles.dueLabel]}
      >
        {dose.label}
      </Text>
    </View>
  )
}

function readRestingPress(isTaken: boolean): number {
  if (isTaken) {
    return EMPTY
  }

  return FULL
}

function neverTakeTouch() {
  return false
}

// In a browser a long press asks for the touch too, and that is not scrolling.
function giveTouchToScrolling() {
  return Platform.OS != 'web'
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    cell: {
      flex: 1,
      minHeight: 44,
      alignItems: 'center',
      gap: 5,
      paddingTop: 6,
      paddingBottom: 6,
      paddingHorizontal: DOME_GAP / 2,
      borderRadius: design.radiusLarge,
      cursor: 'auto',
      userSelect: 'none',
    },
    takeable: {
      cursor: 'pointer',
    },
    dome: {
      width: '100%',
      pointerEvents: 'none',
    },
    layer: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    label: {
      color: design.foreground,
      fontSize: 11,
      fontVariant: ['tabular-nums'],
      letterSpacing: 0.1,
      lineHeight: 14,
      opacity: 0.72,
    },
    dueLabel: {
      fontWeight: '700',
      opacity: 1,
    },
  })

  return styles
}

prepareStyles(createStyles)
