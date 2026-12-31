import { type ReactNode, useEffect, useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  type PressableStateCallbackType,
  ScrollView,
  StyleSheet,
  View,
  type ViewProps,
} from 'react-native'
import { StatusButton } from '../../buttons/status-button/status-button'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { canUseNativeDriver } from '../../device/native-driver'
import { useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import { ChevronLeftIcon } from '../../icons/single/chevron-left-glyph'
import { ChevronRightIcon } from '../../icons/single/chevron-right-glyph'
import { CloseIcon } from '../../icons/single/close-glyph'
import { CrossFade } from '../../motion/cross-fade'
import { Text } from '../../words-and-labels/text/text'

export interface StepTrayStep {
  id: string
  title: string
  description?: string
  // Between the words and the button. The tray becomes as high as this needs.
  content?: ReactNode
  buttonLabel: string
  variant?: 'primary' | 'destructive'
  // Off while something is missing, such as an amount.
  ready?: boolean
  // On while the app is still working on this step.
  waiting?: boolean
}

export interface StepTrayCardProps {
  steps: readonly StepTrayStep[]
  stepIndex: number
  // To the reading side for a later step, to the other one for an earlier.
  slidesFrom: number
  backLabel: string
  closeLabel: string
  spokenPlace: string
  highestContent?: number
  onNext: () => void
  onBack: () => void
  onClose: (() => void) | null
  dragHandlers?: ViewProps
}

interface SlidingStepProps {
  children: ReactNode
  slidesFrom: number
}

export function StepTrayCard({
  steps,
  stepIndex,
  slidesFrom,
  backLabel,
  closeLabel,
  spokenPlace,
  highestContent,
  onNext,
  onBack,
  onClose,
  dragHandlers,
}: StepTrayCardProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useRightToLeft()
  const step = steps[stepIndex]

  if (step == null) {
    return null
  }

  function pickRoundLook({ pressed }: PressableStateCallbackType) {
    return [styles.round, pressed && styles.roundPressed]
  }

  return (
    <View style={styles.card}>
      <View {...dragHandlers} style={styles.top}>
        <View style={styles.corner}>
          {stepIndex > 0 && (
            <Pressable
              accessibilityLabel={backLabel}
              accessibilityRole="button"
              hitSlop={ROUND_HIT_SLOP}
              onPress={onBack}
              style={pickRoundLook}
            >
              {isRightToLeft && (
                <ChevronRightIcon
                  color={design.secondaryForeground}
                  width={16}
                />
              )}
              {isRightToLeft == false && (
                <ChevronLeftIcon
                  color={design.secondaryForeground}
                  width={16}
                />
              )}
            </Pressable>
          )}
        </View>

        <View
          accessibilityLabel={spokenPlace}
          accessibilityRole="image"
          accessible
          style={styles.marks}
        >
          {steps.length > 1 &&
            steps.map(function drawMark(markedStep, markIndex) {
              return (
                <StepMark
                  isCurrent={markIndex == stepIndex}
                  isPassed={markIndex < stepIndex}
                  key={markedStep.id}
                />
              )
            })}
        </View>

        <View style={styles.corner}>
          {onClose != null && (
            <Pressable
              accessibilityLabel={closeLabel}
              accessibilityRole="button"
              hitSlop={ROUND_HIT_SLOP}
              onPress={onClose}
              style={pickRoundLook}
            >
              <CloseIcon color={design.secondaryForeground} width={16} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={[styles.window, { maxHeight: highestContent }]}
      >
        <CrossFade milliseconds={STEP_MILLISECONDS} name={step.id}>
          <SlidingStep slidesFrom={slidesFrom}>
            <Text
              accessibilityLiveRegion="polite"
              role="heading"
              style={styles.title}
            >
              {step.title}
            </Text>
            {step.description != null && (
              <Text style={styles.description}>{step.description}</Text>
            )}
            {step.content != null && (
              <View style={styles.content}>{step.content}</View>
            )}
          </SlidingStep>
        </CrossFade>
      </ScrollView>

      <CrossFade milliseconds={STEP_MILLISECONDS} name={step.id}>
        <StatusButton
          disabled={step.ready == false}
          entrance="none"
          label={step.buttonLabel}
          onPress={onNext}
          size="lg"
          status={pickStatus(step)}
          variant={step.variant ?? 'primary'}
        />
      </CrossFade>
    </View>
  )
}

// A new step comes a little from the side. The one before only fades.
function SlidingStep({ children, slidesFrom }: SlidingStepProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const [arrival] = useState(function createArrival() {
    return new Animated.Value(Number(slidesFrom == 0))
  })
  const [startsFrom] = useState(slidesFrom)

  useEffect(
    function slideIn() {
      const sliding = Animated.timing(arrival, {
        toValue: 1,
        duration: STEP_MILLISECONDS * 1.4 * timeScale,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: canUseNativeDriver(),
      })

      sliding.start()
    },
    [arrival, timeScale],
  )

  const translateX = arrival.interpolate({
    inputRange: [0, 1],
    outputRange: [startsFrom * SLIDE_WAY, 0],
  })

  return (
    <Animated.View style={[styles.words, { transform: [{ translateX }] }]}>
      {children}
    </Animated.View>
  )
}

interface StepMarkProps {
  isCurrent: boolean
  isPassed: boolean
}

function StepMark({ isCurrent, isPassed }: StepMarkProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const [length] = useState(function createLength() {
    return new Animated.Value(Number(isCurrent))
  })

  useEffect(
    function stretchOrShrink() {
      const stretching = Animated.spring(length, {
        toValue: Number(isCurrent),
        stiffness: 300,
        damping: 26,
        mass: 0.8,
        useNativeDriver: false,
      })

      if (timeScale == 0) {
        length.setValue(Number(isCurrent))
        return
      }

      stretching.start()

      return function stopStretching() {
        stretching.stop()
      }
    },
    [isCurrent, length, timeScale],
  )

  const width = length.interpolate({
    inputRange: [0, 1],
    outputRange: [MARK_SIZE, MARK_LENGTH],
  })

  return (
    <Animated.View
      style={[
        styles.mark,
        (isPassed || isCurrent) && styles.passedMark,
        { width },
      ]}
    />
  )
}

function pickStatus(step: StepTrayStep): 'loading' | 'idle' {
  if (step.waiting) {
    return 'loading'
  }

  return 'idle'
}

const STEP_MILLISECONDS = 240
const SLIDE_WAY = 32
const ROUND_SIZE = 32
const ROUND_HIT_SLOP = (44 - ROUND_SIZE) / 2
const MARK_SIZE = 6
const MARK_LENGTH = 20

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    card: {
      gap: design.dialogGap,
      padding: 20,
      borderWidth: 1,
      borderColor: design.border,
      borderRadius: design.radiusExtraLarge * 1.5,
      borderCurve: 'continuous',
      overflow: 'hidden',
      backgroundColor: design.background,
    },
    top: {
      minHeight: ROUND_SIZE,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: -4,
      marginHorizontal: -4,
    },
    // Both corners keep their place, so nothing moves when back comes or goes.
    corner: {
      width: ROUND_SIZE,
      height: ROUND_SIZE,
    },
    round: {
      width: ROUND_SIZE,
      height: ROUND_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: ROUND_SIZE / 2,
      backgroundColor: design.secondary,
    },
    roundPressed: {
      backgroundColor: design.secondaryPressed,
    },
    marks: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 5,
    },
    mark: {
      height: MARK_SIZE,
      borderRadius: MARK_SIZE / 2,
      backgroundColor: design.switchTrack,
    },
    passedMark: {
      backgroundColor: design.primaryInk,
    },
    window: {
      flexGrow: 0,
    },
    words: {
      gap: design.captionGap,
    },
    title: {
      color: design.foreground,
      fontSize: design.titleSize + 2,
      fontWeight: '600',
      letterSpacing: -0.4,
      lineHeight: 26,
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize,
      lineHeight: 21,
    },
    content: {
      paddingTop: design.actionGap,
    },
  })

  return styles
}

prepareStyles(createStyles)
