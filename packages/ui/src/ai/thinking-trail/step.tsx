import { useState } from 'react'
import {
  Animated,
  I18nManager,
  type LayoutChangeEvent,
  Platform,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useDirection } from '../../design/direction'
import { canUseNativeDriver } from '../../device/native-driver'
import { ShimmerText } from '../../motion/shimmer-text/shimmer-text'
import { Text } from '../../words-and-labels/text/text'
import {
  SIGN_SIZE,
  type ThinkingStepKind,
  type ThinkingStepState,
  ThinkingTrailSign,
  useMovingNumber,
} from './sign'

export interface ThinkingStep {
  id: string
  kind: ThinkingStepKind
  title: string
  description?: string
  timeLabel?: string
  state: ThinkingStepState
}

interface ThinkingTrailStepProps {
  step: ThinkingStep
  stackPlace: number
  openness: Animated.Value
  isOpen: boolean
  isLast: boolean
  isNew: boolean
  waitingLabel: string
  failedLabel: string
}

interface TrailLineProps {
  isDrawn: boolean
  isNew: boolean
}

interface StepTitleProps {
  step: ThinkingStep
}

interface StepEndProps {
  step: ThinkingStep
  failedLabel: string
}

export function ThinkingTrailStep({
  step,
  stackPlace,
  openness,
  isOpen,
  isLast,
  isNew,
  waitingLabel,
  failedLabel,
}: ThinkingTrailStepProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isRightToLeft = useDirection() == 'rtl' || I18nManager.isRTL
  const [isAddedLater] = useState(isNew)
  const [wordsHeight, setWordsHeight] = useState<number>()
  const isFinished = step.state == 'done' || step.state == 'failed'

  const arrival = useMovingNumber({
    start: Number(isAddedLater == false),
    target: 1,
    milliseconds: ARRIVE_MILLISECONDS,
    useNativeDriver: false,
  })

  const stackShift = stackPlace * STACK_STEP - STACKED_SIGN_INSET
  const wordsOpacity = openness.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0, 1],
  })
  const signFlight = {
    transform: [
      {
        translateX: openness.interpolate({
          // Signs climb straight up the line and fan out only at the top.
          inputRange: [0, 0.4, 1],
          outputRange: [pickReadingShift(stackShift, isRightToLeft), 0, 0],
        }),
      },
      {
        translateY: openness.interpolate({
          inputRange: [0, 1],
          outputRange: [-measureRiseToHeading(design), 0],
        }),
      },
      {
        scale: openness.interpolate({
          inputRange: [0, 1],
          outputRange: [STACKED_SIGN_SCALE, 1],
        }),
      },
    ],
  }

  function measureWords(event: LayoutChangeEvent) {
    setWordsHeight(event.nativeEvent.layout.height)
  }

  function pickHeight() {
    if (wordsHeight != null) {
      const arrivedHeight = arrival.interpolate({
        inputRange: [0, 1],
        outputRange: [0, wordsHeight],
      })

      return Animated.multiply(openness, arrivedHeight)
    }

    // The first drawing, such as a page from a server, has nothing measured.
    if (isOpen && isAddedLater == false) {
      return undefined
    }

    return 0
  }

  return (
    <View aria-busy={step.state == 'running'} role="listitem">
      <Animated.View style={[styles.window, { height: pickHeight() }]}>
        <View
          onLayout={measureWords}
          style={[styles.words, isLast && styles.wordsLast]}
        >
          {isLast == false && (
            <TrailLine isDrawn={isFinished} isNew={isAddedLater} />
          )}

          <Animated.View style={{ opacity: wordsOpacity }}>
            <View style={styles.titleLine}>
              <View style={styles.titlePlace}>
                <StepTitle step={step} />
              </View>
              <StepEnd failedLabel={failedLabel} step={step} />
            </View>

            {step.description != null && (
              <Text style={styles.description}>{step.description}</Text>
            )}
          </Animated.View>
        </View>
      </Animated.View>

      <Animated.View
        style={[
          styles.signPlace,
          step.state == 'waiting' && { opacity: openness },
          signFlight,
        ]}
      >
        <ThinkingTrailSign
          isNew={isAddedLater}
          kind={step.kind}
          state={step.state}
          waitingLabel={waitingLabel}
        />
      </Animated.View>
    </View>
  )
}

function TrailLine({ isDrawn, isNew }: TrailLineProps) {
  const styles = useStyles(createStyles)
  const drawnShare = useMovingNumber({
    start: Number(isDrawn && isNew == false),
    target: Number(isDrawn),
    milliseconds: DRAW_MILLISECONDS,
    useNativeDriver: canUseNativeDriver(),
  })

  return (
    <View style={styles.line}>
      <Animated.View
        style={[styles.ink, { transform: [{ scaleY: drawnShare }] }]}
      />
    </View>
  )
}

function StepTitle({ step }: StepTitleProps) {
  const styles = useStyles(createStyles)

  if (step.state == 'running') {
    return <ShimmerText size="sm">{step.title}</ShimmerText>
  }

  return (
    <Text
      style={[styles.title, step.state == 'waiting' && styles.titleWaiting]}
    >
      {step.title}
    </Text>
  )
}

function StepEnd({ step, failedLabel }: StepEndProps) {
  const styles = useStyles(createStyles)

  if (step.state == 'failed') {
    return <Text style={[styles.end, styles.endFailed]}>{failedLabel}</Text>
  }

  if (step.timeLabel == null) {
    return null
  }

  return <Text style={styles.end}>{step.timeLabel}</Text>
}

// How wide the signs are when they lie on each other in the folded line.
export function measureStack(signCount: number) {
  if (signCount == 0) {
    return 0
  }

  const lastPlace = pickStackPlace(signCount - 1)

  return STACKED_SIGN_SIZE + lastPlace * STACK_STEP
}

// From the third on, signs lie on the same place, so a long trail stays short.
export function pickStackPlace(signPosition: number) {
  return Math.min(signPosition, MOST_STACK_PLACES - 1)
}

export function readHeadingHeight(design: Design) {
  return design.controlHeightSmall
}

// A folded trail ends right under its heading, so that is where signs start.
function measureRiseToHeading(design: Design) {
  const headingMiddle = readHeadingHeight(design) / 2

  return headingMiddle + SIGN_SIZE / 2
}

function pickReadingShift(shift: number, isRightToLeft: boolean) {
  if (isRightToLeft) {
    return -shift
  }

  return shift
}

// A phone lays out children no taller than a hidden box, but as tall as they
// want inside a scrolling one. Both cut what sticks out.
function pickOverflow() {
  if (Platform.OS == 'web') {
    return 'hidden'
  }

  return 'scroll'
}

const MOST_STACK_PLACES = 3
const STACK_STEP = 14
const STACKED_SIGN_SIZE = 20
const STACKED_SIGN_SCALE = STACKED_SIGN_SIZE / SIGN_SIZE

// A sign shrinks towards its own middle.
const STACKED_SIGN_INSET = (SIGN_SIZE - STACKED_SIGN_SIZE) / 2

const LINE_WIDTH = 1.5
const TITLE_LINE_SPACING = 1.5
const ARRIVE_MILLISECONDS = 420
const DRAW_MILLISECONDS = 480

function createStyles(design: Design) {
  const titleLineHeight = design.labelSize * TITLE_LINE_SPACING

  const styles = StyleSheet.create({
    window: {
      overflow: pickOverflow(),
    },
    words: {
      paddingTop: (SIGN_SIZE - titleLineHeight) / 2,
      paddingBottom: design.dialogGap,
      paddingStart: SIGN_SIZE + 12,
    },
    wordsLast: {
      paddingBottom: 4,
    },
    line: {
      position: 'absolute',
      top: SIGN_SIZE,
      bottom: 0,
      start: (SIGN_SIZE - LINE_WIDTH) / 2,
      width: LINE_WIDTH,
      backgroundColor: design.border,
    },
    ink: {
      flex: 1,
      backgroundColor: design.primaryInk,
      opacity: 0.45,
      transformOrigin: 'top',
    },
    titleLine: {
      flexDirection: 'row',
      gap: 12,
    },
    titlePlace: {
      flex: 1,
    },
    title: {
      color: design.foreground,
      fontSize: design.labelSize,
      fontWeight: '500',
      lineHeight: titleLineHeight,
    },
    titleWaiting: {
      color: design.mutedForeground,
      fontWeight: '400',
    },
    end: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: titleLineHeight,
    },
    endFailed: {
      color: design.destructiveInk,
      fontWeight: '500',
    },
    description: {
      color: design.mutedForeground,
      fontSize: design.labelSize - 1,
      lineHeight: (design.labelSize - 1) * TITLE_LINE_SPACING,
    },
    signPlace: {
      position: 'absolute',
      top: 0,
      start: 0,
      pointerEvents: 'none',
    },
  })

  return styles
}

prepareStyles(createStyles)
