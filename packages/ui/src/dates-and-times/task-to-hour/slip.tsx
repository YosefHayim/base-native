import { type ComponentRef, useLayoutEffect, useRef } from 'react'
import {
  type KeyDownEvent,
  Platform,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { Text } from '../../words-and-labels/text/text'
import type { HourTask } from './rules'

export const slipSize = { width: 164, height: 76 }

interface TaskSlipProps {
  task: HourTask
  lengthWords: string
  isChosen: boolean
  isFocused: boolean
  isWide: boolean
  // Nothing when it can't be moved.
  touches: ViewProps | null
  onPress: (id: string) => void
  onWebClick: (id: string) => void
  onCancel: () => void
}

interface SlipFaceProps {
  task: HourTask
  // How long it takes, or its hour while it is over the day.
  words: string
  isHour?: boolean
}

const RULER_STEP = 15
const LONGEST_RULER = 240

// React Native knows only the pointing hand. A browser has one that grabs.
const GRAB_CURSOR: object = Platform.select({
  web: { cursor: 'grab' },
  default: {},
})

// A task that waits: a paper slip with a printed ruler as long as its time.
export function TaskSlip({
  task,
  lengthWords,
  isChosen,
  isFocused,
  isWide,
  touches,
  onPress,
  onWebClick,
  onCancel,
}: TaskSlipProps) {
  const styles = useStyles(createStyles)
  const slipRef = useRef<ComponentRef<typeof View>>(null)

  useLayoutEffect(
    function takeFocus() {
      if (isFocused && Platform.OS == 'web') {
        slipRef.current?.focus()
      }
    },
    [isFocused],
  )

  function handleKeyDown(event: KeyDownEvent) {
    const { key } = event.nativeEvent

    if (key == 'Escape') {
      onCancel()
      return
    }

    // A browser turns these keys into a click by itself.
    if (Platform.OS != 'web' && (key == 'Enter' || key == ' ')) {
      onPress(task.id)
    }
  }

  function handleWebClick() {
    onWebClick(task.id)
  }

  function handleAccessibilityAction() {
    onPress(task.id)
  }

  const webClicks = { onClick: handleWebClick }
  const buttonParts: ViewProps = {
    accessibilityActions: [{ name: 'activate' }],
    accessibilityRole: 'button',
    'aria-expanded': isChosen,
    onAccessibilityAction: handleAccessibilityAction,
    onKeyDown: handleKeyDown,
    tabIndex: 0,
    ...touches,
    ...(Platform.OS == 'web' && webClicks),
  }

  return (
    <View
      accessibilityLabel={`${task.title}, ${lengthWords}`}
      accessible
      ref={slipRef}
      style={[
        styles.slip,
        isWide && styles.wideSlip,
        touches != null && styles.touchable,
        touches != null && GRAB_CURSOR,
        isChosen && styles.chosenSlip,
      ]}
      {...(touches != null && buttonParts)}
    >
      <SlipFace task={task} words={lengthWords} />
    </View>
  )
}

export function SlipFace({ task, words, isHour = false }: SlipFaceProps) {
  const styles = useStyles(createStyles)
  const isPrimary = task.variant == 'primary'

  return (
    <View aria-hidden style={[styles.face, isPrimary && styles.primaryFace]}>
      <Text
        maxFontSizeMultiplier={1.1}
        numberOfLines={2}
        style={[styles.title, isPrimary && styles.primaryWords]}
      >
        {task.title}
      </Text>

      <View style={styles.lengthLine}>
        <Text
          maxFontSizeMultiplier={1.1}
          numberOfLines={1}
          style={[
            styles.length,
            isHour && styles.hour,
            isPrimary && styles.primaryWords,
          ]}
        >
          {words}
        </Text>
      </View>

      <Ruler isPrimary={isPrimary} minutes={task.minutes} />
    </View>
  )
}

interface RulerProps {
  minutes: number
  isPrimary: boolean
}

// One small line for every quarter of an hour, and a longer one for each hour.
function Ruler({ minutes, isPrimary }: RulerProps) {
  const styles = useStyles(createStyles)
  const marks: number[] = []

  for (
    let minute = 0;
    minute <= Math.min(minutes, LONGEST_RULER);
    minute += RULER_STEP
  ) {
    marks.push(minute)
  }

  return (
    <View style={styles.ruler}>
      {marks.map(function drawMark(minute) {
        return (
          <View
            key={minute}
            style={[
              styles.mark,
              minute % 60 == 0 && styles.hourMark,
              isPrimary && styles.primaryMark,
            ]}
          />
        )
      })}
    </View>
  )
}

function createStyles(design: Design) {
  const radius = Math.min(design.radiusMedium, 8)

  const styles = StyleSheet.create({
    slip: {
      width: slipSize.width,
      height: slipSize.height,
      borderRadius: radius,
    },
    wideSlip: {
      width: '100%',
    },
    touchable: {
      cursor: 'pointer',
      userSelect: 'none',
    },
    chosenSlip: {
      boxShadow: `0 0 0 2px ${design.background}, 0 0 0 4px ${design.primary}`,
    },
    face: {
      flex: 1,
      overflow: 'hidden',
      paddingTop: 8,
      paddingHorizontal: 11,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: radius,
      borderCurve: 'continuous',
      backgroundColor: design.card,
      boxShadow: '0 1px 2px rgba(0, 0, 0, 0.08)',
    },
    primaryFace: {
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    title: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: -0.1,
      lineHeight: 16,
    },
    primaryWords: {
      color: design.primaryForeground,
    },
    lengthLine: {
      position: 'absolute',
      end: 11,
      bottom: 6,
    },
    length: {
      color: design.mutedForeground,
      fontSize: 11.5,
      fontVariant: ['tabular-nums'],
      lineHeight: 15,
    },
    hour: {
      color: design.foreground,
      fontWeight: '600',
    },
    ruler: {
      position: 'absolute',
      start: 11,
      bottom: 0,
      flexDirection: 'row',
      alignItems: 'flex-end',
      gap: 3,
    },
    mark: {
      width: 1.5,
      height: 7,
      backgroundColor: design.input,
    },
    hourMark: {
      height: 13,
      backgroundColor: design.foreground,
    },
    primaryMark: {
      backgroundColor: design.primaryForeground,
    },
  })

  return styles
}

prepareStyles(createStyles)
