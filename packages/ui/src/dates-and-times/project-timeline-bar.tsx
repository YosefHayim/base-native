import { useLayoutEffect } from 'react'
import {
  type AccessibilityActionEvent,
  Animated,
  Easing,
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { usePointedAt } from '../hooks/use-pointed-at'
import { useTimeScale } from '../hooks/use-reduced-motion'
import { Text } from '../words-and-labels/text'
import type { CarryHandle, CarryTouches } from './event-carry'
import { GRIP_WIDTH, readGripOverhang } from './project-timeline-scale'
import type { TaskMove, TimelineTask } from './project-timeline-tasks'
import {
  type ProjectTimelineWords,
  type TimelineWriter,
  writeSpanWithDays,
} from './project-timeline-words'

export interface TimelineTools {
  words: ProjectTimelineWords
  writer: TimelineWriter
  isRightToLeft: boolean
  isChangeable: boolean
  isPressable: boolean
  hintId: string
  onStep: (id: string, move: TaskMove) => void
  onPress: (id: string) => void
}

export interface BarPlace {
  left: number
  top: number
  width: number
}

interface TimelineBarProps {
  task: TimelineTask
  place: BarPlace
  isHeld: boolean
  isTooEarly: boolean
  // A phone has the name right above the bar, and writes the days beside it.
  hasTag: boolean
  spokenWords: string
  tools: TimelineTools
  describeTouches: (handle: CarryHandle) => CarryTouches
  onWebClick: (id: string) => void
  onCancel: () => void
}

export const BAR_HEIGHT = 24

const DIAMOND_SIZE = 16
const TAG_HEIGHT = 24
const SETTLE_MILLISECONDS = 240
const HELD_MILLISECONDS = 80
const LEAST_TOUCH_HEIGHT = 44

const RESIZE_CURSOR: object = Platform.select({
  web: { cursor: 'ew-resize' },
  default: {},
})

export function TimelineBar({
  task,
  place,
  isHeld,
  isTooEarly,
  hasTag,
  spokenWords,
  tools,
  describeTouches,
  onWebClick,
  onCancel,
}: TimelineBarProps) {
  const styles = useStyles(createStyles)
  const { words, writer, isChangeable, isPressable } = tools
  const { left, width } = useBarGlide(place, isHeld)
  const { isPointedAt, pointerParts } = usePointedAt()
  const progress = Math.max(0, Math.min(1, task.progress ?? 0))
  const isTouchable = isChangeable || isPressable

  function handleKeyDown(event: KeyDownEvent) {
    const { key, shiftKey } = event.nativeEvent
    let dayCount = 0

    if (key == 'Escape') {
      onCancel()
      return
    }

    // A browser turns these keys into a click by itself.
    if (Platform.OS != 'web' && (key == 'Enter' || key == ' ')) {
      tools.onPress(task.id)
      return
    }

    if (key == 'ArrowRight') {
      dayCount = 1
    }

    if (key == 'ArrowLeft') {
      dayCount = -1
    }

    if (dayCount == 0 || isChangeable == false) {
      return
    }

    if (tools.isRightToLeft) {
      dayCount = -dayCount
    }

    event.preventDefault()

    if (shiftKey) {
      tools.onStep(task.id, { grip: 'end', dayCount })
      return
    }

    tools.onStep(task.id, { grip: 'all', dayCount })
  }

  function handleAccessibilityAction({
    nativeEvent,
  }: AccessibilityActionEvent) {
    switch (nativeEvent.actionName) {
      case 'activate':
        tools.onPress(task.id)
        return

      case 'moveEarlier':
        tools.onStep(task.id, { grip: 'all', dayCount: -1 })
        return

      case 'moveLater':
        tools.onStep(task.id, { grip: 'all', dayCount: 1 })
        return

      case 'shorten':
        tools.onStep(task.id, { grip: 'end', dayCount: -1 })
        return

      case 'lengthen':
        tools.onStep(task.id, { grip: 'end', dayCount: 1 })
    }
  }

  function listActions() {
    const actions = []

    if (isPressable) {
      actions.push({ name: 'activate' })
    }

    if (isChangeable) {
      actions.push(
        { name: 'moveEarlier', label: words.moveEarlier },
        { name: 'moveLater', label: words.moveLater },
      )
    }

    if (isChangeable && task.milestone != true) {
      actions.push(
        { name: 'shorten', label: words.shorten },
        { name: 'lengthen', label: words.lengthen },
      )
    }

    return actions
  }

  function handleWebClick() {
    onWebClick(task.id)
  }

  const webClicks = { onClick: handleWebClick }
  const buttonParts: ViewProps = {
    accessibilityActions: listActions(),
    accessibilityRole: 'button',
    onAccessibilityAction: handleAccessibilityAction,
    onKeyDown: handleKeyDown,
    tabIndex: 0,
    ...describeTouches({ id: task.id, grip: 'all' }),
    ...(isChangeable && { 'aria-describedby': tools.hintId }),
    ...(Platform.OS == 'web' && webClicks),
  }

  // The part that is done grows from the start.
  const doneSide = pickDoneSide(tools.isRightToLeft)
  const hasGrip = isChangeable && task.milestone != true

  return (
    <Animated.View
      {...pointerParts}
      style={[
        styles.place,
        { left, width, top: place.top },
        isHeld && styles.heldPlace,
      ]}
    >
      <View
        accessibilityLabel={spokenWords}
        accessible
        style={[
          styles.touchPlace,
          task.milestone && styles.milestoneTouchPlace,
          isTouchable && styles.touchable,
        ]}
        {...(isTouchable && buttonParts)}
      >
        {task.milestone && (
          <View
            style={[
              styles.diamond,
              isTooEarly && styles.earlyDiamond,
              isHeld && styles.held,
            ]}
          />
        )}
        {task.milestone != true && (
          <View
            style={[
              styles.bar,
              isTooEarly && styles.earlyBar,
              isHeld && styles.held,
            ]}
          >
            <View
              style={[
                styles.done,
                doneSide,
                { width: `${progress * 100}%` },
                progress == 1 && styles.finished,
              ]}
            />
          </View>
        )}
      </View>

      {hasGrip && (
        <View
          aria-hidden
          style={[
            styles.grip,
            pickGripSide(tools.isRightToLeft, place.width),
            RESIZE_CURSOR,
          ]}
          {...describeTouches({ id: task.id, grip: 'end' })}
        >
          {(isPointedAt || isHeld) && (
            <View pointerEvents="none" style={styles.gripSign} />
          )}
        </View>
      )}

      {isHeld && hasTag && (
        <View aria-hidden pointerEvents="none" style={styles.tagPlace}>
          <Text numberOfLines={1} style={styles.tag}>
            {writeSpanWithDays(task, writer, words)}
          </Text>
        </View>
      )}
    </Animated.View>
  )
}

function useBarGlide({ left, width }: BarPlace, isHeld: boolean) {
  const timeScale = useTimeScale()
  const leftValue = useAnimatedValue(left)
  const widthValue = useAnimatedValue(width)

  useLayoutEffect(
    function goToPlace() {
      let duration = SETTLE_MILLISECONDS * timeScale

      if (isHeld && timeScale > 0) {
        duration = HELD_MILLISECONDS
      }

      function glide(value: Animated.Value, toValue: number) {
        return Animated.timing(value, {
          toValue,
          duration,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: false,
        })
      }

      Animated.parallel([
        glide(leftValue, left),
        glide(widthValue, width),
      ]).start()
    },
    [left, width, isHeld, timeScale, leftValue, widthValue],
  )

  return { left: leftValue, width: widthValue }
}

// The days always run in one physical direction, so the sides are written out.
function pickDoneSide(isRightToLeft: boolean) {
  if (isRightToLeft) {
    return { right: 0 }
  }

  return { left: 0 }
}

function pickGripSide(isRightToLeft: boolean, barWidth: number) {
  const overhang = readGripOverhang(barWidth)

  if (isRightToLeft) {
    return { left: -overhang }
  }

  return { right: -overhang }
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      position: 'absolute',
      height: BAR_HEIGHT,
      justifyContent: 'center',
    },
    heldPlace: {
      zIndex: 4,
    },
    // The bar is lower than a finger, so the place to touch is higher.
    touchPlace: {
      height: LEAST_TOUCH_HEIGHT,
      marginVertical: (BAR_HEIGHT - LEAST_TOUCH_HEIGHT) / 2,
      justifyContent: 'center',
    },
    milestoneTouchPlace: {
      width: LEAST_TOUCH_HEIGHT,
      alignSelf: 'center',
      alignItems: 'center',
      flexShrink: 0,
    },
    touchable: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    bar: {
      height: BAR_HEIGHT,
      overflow: 'hidden',
      borderRadius: Math.min(design.radiusMedium, 7),
      borderCurve: 'continuous',
      backgroundColor: design.switchTrack,
    },
    earlyBar: {
      borderWidth: 2,
      borderColor: design.destructive,
    },
    held: {
      boxShadow: design.panelShadow,
    },
    done: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      backgroundColor: design.primary,
    },
    finished: {
      opacity: 0.45,
    },
    diamond: {
      width: DIAMOND_SIZE,
      height: DIAMOND_SIZE,
      borderRadius: 3,
      backgroundColor: design.primary,
      transform: [{ rotate: '45deg' }],
    },
    earlyDiamond: {
      backgroundColor: design.destructive,
    },
    grip: {
      position: 'absolute',
      top: -10,
      bottom: -10,
      width: GRIP_WIDTH,
      alignItems: 'center',
      justifyContent: 'center',
      userSelect: 'none',
    },
    gripSign: {
      width: 3,
      height: 10,
      marginEnd: 4,
      borderRadius: 1.5,
      opacity: 0.55,
      backgroundColor: design.background,
    },
    tagPlace: {
      position: 'absolute',
      left: -100,
      right: -100,
      bottom: BAR_HEIGHT + 6,
      alignItems: 'center',
    },
    tag: {
      paddingHorizontal: 9,
      overflow: 'hidden',
      borderRadius: 7,
      backgroundColor: design.foreground,
      color: design.background,
      fontSize: 12,
      fontWeight: '600',
      fontVariant: ['tabular-nums'],
      lineHeight: TAG_HEIGHT,
    },
  })

  return styles
}

prepareStyles(createStyles)
