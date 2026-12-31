import { useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Modal,
  Platform,
  type StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  type ViewProps,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { KEEP_FINGER } from '../../device/keep-finger'
import { canUseNativeDriver } from '../../device/native-driver'
import { useWindowBackButton } from '../../hooks/use-back-button'
import { useKeyboardTop } from '../../hooks/use-keyboard-top'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useModalRoom } from '../use-modal-room'
import { WindowBackdrop } from '../window-backdrop'
import { WindowTop } from '../window-top'
import { StepTrayCard, type StepTrayCardProps } from './card'
import { isPulledAway, readTrayShift } from './rules'

interface StepTrayWindowProps {
  isOpen: boolean
  label: string
  bottomInset: number
  onClose: () => void
  // The back button of an Android phone goes one step back first.
  onBack: () => void
  card: Omit<StepTrayCardProps, 'onClose'>
  style: StyleProp<ViewStyle>
}

interface TrayDrag {
  startY: number
  lastY: number
  lastTime: number
  downSpeed: number
}

// The tray floats a little above the bottom edge, over the dimmed app.
export function StepTrayWindow({
  isOpen,
  label,
  bottomInset,
  onClose,
  onBack,
  card,
  style,
}: StepTrayWindowProps) {
  const styles = useStyles(createStyles)
  const appWindow = useWindowDimensions()
  const room = useModalRoom()
  const keyboardTop = useKeyboardTop()
  const timeScale = useTimeScale()
  const [isMounted, setIsMounted] = useState(isOpen)
  const [share] = useState(function createShare() {
    return new Animated.Value(0)
  })
  const [shift] = useState(function createShift() {
    return new Animated.Value(0)
  })
  const [pulledAwayCount, setPulledAwayCount] = useState(0)
  const drag = useRef<TrayDrag | null>(null)
  const trayHeight = useRef(0)

  if (isOpen && isMounted == false) {
    setIsMounted(true)
  }

  useEffect(
    function comeOrGo() {
      if (isMounted == false) {
        return
      }

      const moving = Animated.timing(share, {
        toValue: Number(isOpen),
        duration: OPEN_MILLISECONDS * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      moving.start(function leaveWhenGone({ finished }) {
        if (finished && isOpen == false) {
          setIsMounted(false)
          shift.setValue(0)
        }
      })
    },
    [isMounted, isOpen, share, shift, timeScale],
  )

  // Pulled away, but the app kept it open, or opened it again on its way out.
  useEffect(
    function comeBackWhenKeptOpen() {
      if (isOpen && pulledAwayCount > 0) {
        springBack(shift)
      }
    },
    [isOpen, pulledAwayCount, shift],
  )

  const goBack = useWindowBackButton(isMounted, function leaveStep() {
    // On a computer this is the Escape key, which closes a window.
    if (Platform.OS == 'web') {
      onClose()
      return
    }

    onBack()
  })

  if (isMounted == false) {
    return null
  }

  function takeTray(event: GestureResponderEvent) {
    const { pageY, timestamp } = event.nativeEvent

    drag.current = {
      startY: pageY,
      lastY: pageY,
      lastTime: timestamp,
      downSpeed: 0,
    }

    return KEEP_FINGER
  }

  function pullTray(event: GestureResponderEvent) {
    const { pageY, timestamp } = event.nativeEvent

    if (drag.current == null) {
      return
    }

    const milliseconds = Math.max(timestamp - drag.current.lastTime, 1)

    drag.current.downSpeed = (pageY - drag.current.lastY) / milliseconds
    drag.current.lastY = pageY
    drag.current.lastTime = timestamp

    shift.setValue(readTrayShift(pageY - drag.current.startY))
  }

  function letGo() {
    if (drag.current == null) {
      return
    }

    const { startY, lastY, downSpeed } = drag.current

    drag.current = null

    const isClosing = isPulledAway({
      movedDown: lastY - startY,
      downSpeed,
      trayHeight: trayHeight.current,
    })

    if (isClosing) {
      setPulledAwayCount(pulledAwayCount + 1)
      onClose()
      return
    }

    springBack(shift)
  }

  function rememberHeight(event: LayoutChangeEvent) {
    trayHeight.current = event.nativeEvent.layout.height
  }

  const dragHandlers: ViewProps = {
    onStartShouldSetResponder: takeTouch,
    onResponderGrant: takeTray,
    onResponderMove: pullTray,
    onResponderRelease: letGo,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepTouch,
  }

  const keyboardHeight = readKeyboardHeight()
  const roomAbove = appWindow.height - keyboardHeight

  function readKeyboardHeight(): number {
    if (Platform.OS == 'android') {
      return room.keyboard
    }

    if (keyboardTop == null) {
      return 0
    }

    return Math.max(appWindow.height - keyboardTop, 0)
  }

  const comeUp = share.interpolate({
    inputRange: [0, 1],
    outputRange: [HIDDEN_WAY, 0],
  })

  let bottom = MARGIN + Math.max(bottomInset, room.bottom)

  if (keyboardHeight > 0) {
    bottom = MARGIN + keyboardHeight
  }

  return (
    <Modal
      accessibilityLabel={label}
      animationType="none"
      navigationBarTranslucent={room.coversBars}
      onRequestClose={goBack}
      statusBarTranslucent={room.coversBars}
      transparent
      visible
    >
      <Animated.View style={[styles.cover, { opacity: share }]}>
        <WindowBackdrop onPress={onClose} style={styles.scrim} />
      </Animated.View>

      <View pointerEvents="box-none" style={styles.screen}>
        <Animated.View
          accessibilityViewIsModal
          onAccessibilityEscape={onClose}
          onLayout={rememberHeight}
          style={[
            styles.place,
            {
              marginBottom: bottom,
              opacity: share,
              transform: [{ translateY: Animated.add(comeUp, shift) }],
            },
          ]}
        >
          <WindowTop coversBars={room.coversBars}>
            <View style={style}>
              <StepTrayCard
                {...card}
                dragHandlers={dragHandlers}
                highestContent={Math.max(
                  roomAbove - AROUND_THE_CONTENT,
                  SMALLEST_CONTENT,
                )}
                onClose={onClose}
              />
            </View>
          </WindowTop>
        </Animated.View>
      </View>
    </Modal>
  )
}

function takeTouch() {
  return true
}

function keepTouch() {
  return false
}

function springBack(shift: Animated.Value) {
  const comingBack = Animated.spring(shift, {
    toValue: 0,
    stiffness: 320,
    damping: 26,
    mass: 0.9,
    useNativeDriver: canUseNativeDriver(),
  })

  comingBack.start()
}

const OPEN_MILLISECONDS = 320
const HIDDEN_WAY = 360
const MARGIN = 12
// The top row, the button, the paddings and some of the app above.
const AROUND_THE_CONTENT = 260
const SMALLEST_CONTENT = 120

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    cover: {
      ...StyleSheet.absoluteFill,
    },
    scrim: {
      ...StyleSheet.absoluteFill,
      backgroundColor: design.scrim,
    },
    screen: {
      flex: 1,
      justifyContent: 'flex-end',
      overflow: 'hidden',
    },
    place: {
      width: '100%',
      maxWidth: 440,
      alignSelf: 'center',
      paddingHorizontal: MARGIN,
    },
  })

  return styles
}

prepareStyles(createStyles)
