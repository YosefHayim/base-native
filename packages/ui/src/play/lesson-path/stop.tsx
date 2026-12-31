import { useEffect } from 'react'
import { Animated, Easing, Pressable, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import { prepareStyles, useStyles } from '../../design/design-provider'
import { drawInsideRing } from '../../design/inside-ring'
import { canUseNativeDriver } from '../../device/native-driver'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion } from '../../hooks/use-reduced-motion'
import { Icon, type IconName } from '../../icons/icon/icon'
import { ArrowRightIcon } from '../../icons/single/arrow-right-glyph'
import { Text } from '../../words-and-labels/text/text'
import {
  isOnStartSide,
  type LessonStep,
  type LessonStepState,
  placeStop,
  STEP_HEIGHT,
} from './trail'

interface LessonPathStopProps {
  step: LessonStep
  index: number
  width: number
  state: LessonStepState
  startLabel: string
  spokenLabel: string
  onPress: (() => void) | undefined
}

interface MarkerProps {
  step: LessonStep
  state: LessonStepState
}

interface StepWordsProps {
  step: LessonStep
  state: LessonStepState
  startLabel: string
}

export function LessonPathStop({
  step,
  index,
  width,
  state,
  startLabel,
  spokenLabel,
  onPress,
}: LessonPathStopProps) {
  const styles = useStyles(createStyles)
  const { x, y } = placeStop(index, width)
  const isLocked = state == 'locked'
  const isAtStart = isOnStartSide(index)

  // The words fill the room between the stop and the far edge.
  let place = {
    start: x - MARKER_BOX / 2,
    end: 0,
    top: y - STEP_HEIGHT / 2,
  }

  if (isAtStart == false) {
    place = { ...place, start: 0, end: width - x - MARKER_BOX / 2 }
  }

  return (
    <View role="listitem" style={[styles.place, place]}>
      <Pressable
        accessibilityLabel={spokenLabel}
        accessibilityRole="button"
        aria-disabled={isLocked || onPress == null}
        aria-current={state == 'current' && 'step'}
        disabled={isLocked || onPress == null}
        onPress={onPress}
        style={function pickStopLook({ pressed }) {
          return [
            styles.stop,
            isAtStart == false && styles.mirroredStop,
            pressed && styles.pressed,
          ]
        }}
      >
        <View style={styles.markerBox}>
          {state == 'current' && <BreathingLight />}
          <Marker state={state} step={step} />
        </View>

        <StepWords startLabel={startLabel} state={state} step={step} />
      </Pressable>
    </View>
  )
}

function StepWords({ step, state, startLabel }: StepWordsProps) {
  const styles = useStyles(createStyles)
  const isCurrent = state == 'current'

  return (
    <View style={[styles.words, isCurrent && styles.currentWords]}>
      <Text
        numberOfLines={2}
        style={[styles.label, state == 'locked' && styles.lockedLabel]}
      >
        {step.label}
      </Text>

      {step.description != null && (
        <Text numberOfLines={1} style={styles.description}>
          {step.description}
        </Text>
      )}

      {isCurrent && startLabel != '' && (
        <View style={styles.start}>
          <Text style={styles.startLabel}>{startLabel}</Text>
          <ArrowRightIcon
            color="primaryInk"
            height={14}
            strokeWidth={2}
            width={14}
          />
        </View>
      )}
    </View>
  )
}

// A lesson is a round stone, a test stands on its corner, a reward is a box. So
// what waits ahead is told by its shape, also while it is locked.
function Marker({ step, state }: MarkerProps) {
  const styles = useStyles(createStyles)
  const kind = step.kind ?? 'lesson'
  const isLocked = state == 'locked'
  const iconName = pickIcon(step, state)

  let ink: 'primaryForeground' | 'mutedForeground' = 'primaryForeground'

  if (isLocked) {
    ink = 'mutedForeground'
  }

  return (
    <View
      style={[
        styles.marker,
        kind == 'lesson' && styles.lesson,
        kind == 'test' && styles.test,
        kind == 'reward' && styles.reward,
        isLocked && styles.locked,
      ]}
    >
      {iconName != null && (
        <View style={kind == 'test' && styles.upright}>
          <Icon
            color={ink}
            height={16}
            name={iconName}
            strokeWidth={1.8}
            width={16}
          />
        </View>
      )}

      {iconName == null && (
        <View style={[styles.core, isLocked && styles.lockedCore]} />
      )}
    </View>
  )
}

function pickIcon(step: LessonStep, state: LessonStepState): IconName | null {
  if (state == 'done') {
    return 'check'
  }

  switch (step.kind) {
    case 'test':
      return 'flag'

    case 'reward':
      return 'gift'

    default:
      return null
  }
}

// Two soft rings that open and fade, at the pace of a calm breath.
function BreathingLight() {
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()
  const breath = useAnimatedValue(0)

  useEffect(
    function breathe() {
      if (isMotionReduced) {
        breath.setValue(0.5)
        return
      }

      const breathing = Animated.loop(
        Animated.sequence([
          Animated.timing(breath, {
            toValue: 1,
            duration: BREATH_MILLISECONDS,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: canUseNativeDriver(),
          }),
          Animated.timing(breath, {
            toValue: 0,
            duration: BREATH_MILLISECONDS,
            easing: Easing.inOut(Easing.sin),
            useNativeDriver: canUseNativeDriver(),
          }),
        ]),
      )

      breathing.start()

      return function stopBreathing() {
        breathing.stop()
      }
    },
    [breath, isMotionReduced],
  )

  const nearScale = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [0.74, 0.92],
  })

  const farScale = breath.interpolate({
    inputRange: [0, 1],
    outputRange: [0.74, 1.24],
  })

  return (
    <View pointerEvents="none" style={styles.lightPlace}>
      <Animated.View
        style={[
          styles.light,
          styles.farLight,
          { transform: [{ scale: farScale }] },
        ]}
      />
      <Animated.View
        style={[styles.light, { transform: [{ scale: nearScale }] }]}
      />
    </View>
  )
}

const MARKER_BOX = 60
const BREATH_MILLISECONDS = 1900

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    place: {
      position: 'absolute',
      height: STEP_HEIGHT,
    },
    stop: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 2,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      ...drawInsideRing(design.radiusPanel),
    },
    mirroredStop: {
      flexDirection: 'row-reverse',
    },
    pressed: {
      opacity: 0.7,
    },
    markerBox: {
      width: MARKER_BOX,
      height: MARKER_BOX,
      alignItems: 'center',
      justifyContent: 'center',
    },
    marker: {
      width: 32,
      height: 32,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: design.primary,
      backgroundColor: design.primary,
    },
    lesson: {
      borderRadius: 16,
    },
    test: {
      borderRadius: 9,
      borderCurve: 'continuous',
      transform: [{ rotate: '45deg' }],
    },
    reward: {
      width: 36,
      borderRadius: 9,
      borderCurve: 'continuous',
    },
    locked: {
      borderColor: design.switchTrack,
      backgroundColor: design.background,
    },
    upright: {
      transform: [{ rotate: '-45deg' }],
    },
    core: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: design.primaryForeground,
    },
    lockedCore: {
      width: 7,
      height: 7,
      backgroundColor: design.switchTrack,
    },
    lightPlace: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
    },
    light: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      borderRadius: MARKER_BOX / 2,
      backgroundColor: design.primary,
      opacity: 0.16,
    },
    farLight: {
      opacity: 0.08,
    },
    words: {
      flexShrink: 1,
      gap: 2,
      paddingVertical: 6,
      paddingHorizontal: 8,
    },
    currentWords: {
      paddingVertical: 11,
      paddingHorizontal: 14,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusPanel,
      borderCurve: 'continuous',
      backgroundColor: design.background,
      boxShadow: '0 8px 20px -8px rgba(0, 0, 0, 0.18)',
    },
    label: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '600',
      letterSpacing: -0.2,
      lineHeight: design.labelSize + 5,
    },
    lockedLabel: {
      color: design.mutedForeground,
      fontWeight: '500',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 2,
      lineHeight: 17,
    },
    start: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      paddingTop: 4,
    },
    startLabel: {
      color: design.primaryInk,
      fontSize: design.labelSize - 1,
      fontWeight: '600',
      lineHeight: 18,
    },
  })

  return styles
}

prepareStyles(createStyles)
