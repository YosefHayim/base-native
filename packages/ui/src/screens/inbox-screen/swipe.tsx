import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  type GestureResponderEvent,
  type LayoutChangeEvent,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
  useVibration,
} from '../../design/design-provider'
import { KEEP_FINGER } from '../../device/keep-finger'
import { canUseNativeDriver } from '../../device/native-driver'
import { scrollsUpAndDown } from '../../device/web-touches'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { Icon, type IconName } from '../../icons/icon/icon'
import { Text } from '../../words-and-labels/text/text'
import {
  isPulledToTheEnd,
  limitRowPull,
  pickSwipeEnd,
  readRowPull,
  START_ACTION_DISTANCE,
} from '../inbox-swipe'

export interface InboxAction {
  label: string
  icon: IconName
  // The conversation leaves the list, so the row flies out first.
  takesRowAway?: boolean
  onPress: () => void
}

interface InboxSwipeProps {
  children: ReactNode
  // Pulling the row forward does this at once.
  startAction?: InboxAction | undefined
  // Uncovered at the end of the row. Pulling all the way does the last one.
  endActions: readonly InboxAction[]
  open: boolean
  onOpenChange: (open: boolean) => void
  // Says false when a finger comes down and true once it pulls. A browser sends
  // a click after a pull, which the row then leaves out.
  onPulledChange: (pulled: boolean) => void
}

export function InboxSwipe({
  children,
  startAction,
  endActions,
  open,
  onOpenChange,
  onPulledChange,
}: InboxSwipeProps) {
  const styles = useStyles(createStyles)
  const vibrate = useVibration()
  const isRightToLeft = useRightToLeft()
  const timeScale = useTimeScale()

  const [rowWidth, setRowWidth] = useState(0)
  const [isUncovered, setIsUncovered] = useState(false)
  const [isReadyToStart, setIsReadyToStart] = useState(false)
  const [isReadyToEnd, setIsReadyToEnd] = useState(false)
  const pull = useAnimatedValue(0)
  const touch = useRef({
    firstX: 0,
    firstY: 0,
    startPulled: 0,
    pulled: 0,
    time: 0,
    speed: 0,
  })
  const wayBack = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Goes on for a moment after closing, until the row covers the buttons again.
  const showsActions = open || isUncovered
  const buttonsWidth = endActions.length * BUTTON_WIDTH
  let direction = 1

  if (isRightToLeft) {
    direction = -1
  }

  useEffect(
    function followOpen() {
      let goal = 0

      if (open) {
        goal = -buttonsWidth
      }

      touch.current.pulled = goal

      glide({
        pull,
        goal,
        timeScale,
        onArrive: function coverButtons() {
          setIsUncovered(open)
        },
      })
    },
    [open, buttonsWidth, pull, timeScale],
  )

  useEffect(function stayAwayAtTheEnd() {
    return function forgetWayBack() {
      clearTimeout(wayBack.current)
    }
  }, [])

  // A row that is still in the list a moment later wasn't taken away, such as
  // when the app couldn't archive it. Then it comes back.
  function throwOut(action: InboxAction) {
    settle(-rowWidth, function act() {
      action.onPress()

      wayBack.current = setTimeout(function comeBack() {
        setIsReadyToEnd(false)
        settle(0)
        onOpenChange(false)
      }, WAY_BACK_MILLISECONDS)
    })
  }

  function settle(goal: number, afterwards?: () => void) {
    touch.current.pulled = goal

    glide({
      pull,
      goal,
      timeScale,
      onArrive: function finish() {
        setIsUncovered(goal != 0)
        afterwards?.()
      },
    })
  }

  function measureRow({ nativeEvent }: LayoutChangeEvent) {
    setRowWidth(nativeEvent.layout.width)
  }

  // Asked on the way down, only to remember where the finger came down.
  function rememberFirstTouch({ nativeEvent }: GestureResponderEvent) {
    touch.current.firstX = nativeEvent.pageX
    touch.current.firstY = nativeEvent.pageY
    onPulledChange(false)

    return false
  }

  function isAcross({ nativeEvent }: GestureResponderEvent) {
    const movedAcross = Math.abs(nativeEvent.pageX - touch.current.firstX)
    const movedDown = Math.abs(nativeEvent.pageY - touch.current.firstY)

    return movedAcross >= DRAG_SLOP && movedAcross > movedDown * 1.5
  }

  function startPulling({ nativeEvent }: GestureResponderEvent) {
    clearTimeout(wayBack.current)
    touch.current.firstX = nativeEvent.pageX
    touch.current.startPulled = touch.current.pulled
    touch.current.time = nativeEvent.timestamp
    touch.current.speed = 0
    onPulledChange(true)
    setIsUncovered(true)

    return KEEP_FINGER
  }

  function followFinger({ nativeEvent }: GestureResponderEvent) {
    const asked = readRowPull({
      startPulled: touch.current.startPulled,
      movedRight: nativeEvent.pageX - touch.current.firstX,
      isRightToLeft,
    })
    const pulled = limitRowPull(asked, {
      hasStartAction: startAction != null,
      buttonsWidth,
      rowWidth,
    })
    const passedTime = nativeEvent.timestamp - touch.current.time

    if (passedTime > 0) {
      touch.current.speed = (pulled - touch.current.pulled) / passedTime
    }

    touch.current.pulled = pulled
    touch.current.time = nativeEvent.timestamp
    pull.setValue(pulled)

    const isNowReadyToStart = pulled >= START_ACTION_DISTANCE
    const isNowReadyToEnd = isPulledToTheEnd(pulled, rowWidth)

    if (
      (isNowReadyToStart && isReadyToStart == false) ||
      (isNowReadyToEnd && isReadyToEnd == false)
    ) {
      vibrate('tick')
    }

    setIsReadyToStart(isNowReadyToStart)
    setIsReadyToEnd(isNowReadyToEnd)
  }

  function letGo() {
    const { pulled, speed } = touch.current
    const swipeEnd = pickSwipeEnd({ pulled, speed, buttonsWidth, rowWidth })
    const lastAction = endActions.at(-1)

    setIsReadyToStart(false)

    if (swipeEnd == 'endAction' && lastAction?.takesRowAway) {
      throwOut(lastAction)
      return
    }

    setIsReadyToEnd(false)

    switch (swipeEnd) {
      case 'startAction':
        settle(0)
        onOpenChange(false)
        startAction?.onPress()
        break

      case 'endAction':
        settle(0)
        onOpenChange(false)
        lastAction?.onPress()
        break

      case 'open':
        settle(-buttonsWidth)
        onOpenChange(true)
        break

      case 'closed':
        settle(0)
        onOpenChange(false)
        break
    }
  }

  const touches = {
    onStartShouldSetResponderCapture: rememberFirstTouch,
    onMoveShouldSetResponderCapture: isAcross,
    onResponderGrant: startPulling,
    onResponderMove: followFinger,
    onResponderRelease: letGo,
    onResponderTerminate: letGo,
    onResponderTerminationRequest: keepTouch,
  }

  return (
    <View style={styles.row} onLayout={measureRow} {...touches}>
      {showsActions && startAction != null && (
        <StartMark action={startAction} isReady={isReadyToStart} pull={pull} />
      )}

      {showsActions && (
        <EndButtons
          actions={endActions}
          isPulledAllTheWay={isReadyToEnd}
          pull={pull}
          onAct={function closeAfterwards() {
            settle(0)
            onOpenChange(false)
          }}
        />
      )}

      <Animated.View
        style={[
          styles.face,
          { transform: [{ translateX: Animated.multiply(pull, direction) }] },
        ]}
      >
        {children}
      </Animated.View>
    </View>
  )
}

interface StartMarkProps {
  action: InboxAction
  isReady: boolean
  pull: Animated.Value
}

// Turns to the accent once letting go does something.
function StartMark({ action, isReady, pull }: StartMarkProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let ink = design.secondaryForeground

  if (isReady) {
    ink = design.primaryForeground
  }

  const opacity = pull.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 1],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      aria-hidden={true}
      style={[styles.startSide, isReady && styles.mainButton, { opacity }]}
    >
      <View style={styles.button}>
        <Icon color={ink} height={22} name={action.icon} width={22} />
        <Text numberOfLines={1} style={[styles.buttonLabel, { color: ink }]}>
          {action.label}
        </Text>
      </View>
    </Animated.View>
  )
}

interface EndButtonsProps {
  actions: readonly InboxAction[]
  isPulledAllTheWay: boolean
  pull: Animated.Value
  onAct: () => void
}

function EndButtons({
  actions,
  isPulledAllTheWay,
  pull,
  onAct,
}: EndButtonsProps) {
  const styles = useStyles(createStyles)
  const lastAction = actions.at(-1)
  // The ground goes on in the color of the button beside it.
  const hasMainGround = isPulledAllTheWay || actions.length == 1

  const opacity = pull.interpolate({
    inputRange: [-1, 0],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      style={[styles.endSide, hasMainGround && styles.mainButton, { opacity }]}
    >
      {actions.map(function showAction(action) {
        const isLast = action == lastAction

        return (
          <EndButton
            action={action}
            isHidden={isPulledAllTheWay && isLast == false}
            isMain={isLast}
            key={action.label}
            onAct={onAct}
          />
        )
      })}
    </Animated.View>
  )
}

interface EndButtonProps {
  action: InboxAction
  isMain: boolean
  isHidden: boolean
  onAct: () => void
}

function EndButton({ action, isMain, isHidden, onAct }: EndButtonProps) {
  const styles = useStyles(createStyles)
  const design = useDesign()
  let ink = design.secondaryForeground

  if (isMain) {
    ink = design.primaryForeground
  }

  function act() {
    onAct()
    action.onPress()
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [
      styles.button,
      isMain && styles.mainButton,
      isHidden && styles.hidden,
      pressed && styles.pressed,
    ]
  }

  return (
    <Pressable
      accessibilityLabel={action.label}
      accessibilityRole="button"
      style={pickLook}
      onPress={act}
    >
      <Icon color={ink} height={22} name={action.icon} width={22} />
      <Text numberOfLines={1} style={[styles.buttonLabel, { color: ink }]}>
        {action.label}
      </Text>
    </Pressable>
  )
}

function keepTouch() {
  return false
}

interface Glide {
  pull: Animated.Value
  goal: number
  timeScale: number
  onArrive: () => void
}

function glide({ pull, goal, timeScale, onArrive }: Glide) {
  const gliding = Animated.timing(pull, {
    toValue: goal,
    duration: SETTLE_MILLISECONDS * timeScale,
    easing: Easing.out(Easing.cubic),
    useNativeDriver: canUseNativeDriver(),
  })

  gliding.start(function finish({ finished }) {
    if (finished) {
      onArrive()
    }
  })
}

const BUTTON_WIDTH = 76
const DRAG_SLOP = 8
const SETTLE_MILLISECONDS = 220
const WAY_BACK_MILLISECONDS = 400

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      overflow: 'hidden',
      ...scrollsUpAndDown,
    },
    face: {
      backgroundColor: design.background,
    },
    startSide: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      backgroundColor: design.secondary,
    },
    endSide: {
      ...StyleSheet.absoluteFill,
      flexDirection: 'row',
      justifyContent: 'flex-end',
      backgroundColor: design.secondary,
    },
    mainButton: {
      backgroundColor: design.primary,
    },
    button: {
      width: BUTTON_WIDTH,
      alignItems: 'center',
      justifyContent: 'center',
      gap: 6,
      paddingHorizontal: 4,
    },
    hidden: {
      opacity: 0,
    },
    pressed: {
      opacity: 0.7,
    },
    buttonLabel: {
      fontSize: 12,
      fontWeight: '500',
      lineHeight: 16,
    },
  })

  return styles
}

prepareStyles(createStyles)
