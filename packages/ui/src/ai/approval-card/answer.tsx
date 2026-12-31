import { useEffect } from 'react'
import { Animated, Easing, StyleSheet, View } from 'react-native'
import type { Design } from '../../design/design/design'
import {
  prepareStyles,
  useDesign,
  useStyles,
} from '../../design/design-provider'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useReducedMotion, useTimeScale } from '../../hooks/use-reduced-motion'
import { CheckMark } from '../../icons/check-mark'
import { CloseIcon } from '../../icons/single/close-glyph'
import { Text } from '../../words-and-labels/text/text'
import { type ApprovalValue, RAIL_GAP, RAIL_WIDTH } from './rules'

interface AnswerWordsProps {
  value: ApprovalValue
  words: string
  timeLabel: string
}

interface HoldColors {
  plate: string
  ink: string
}

interface ApprovalAnswerProps extends AnswerWordsProps {
  colors: HoldColors
  // How wide the buttons were together. Zero when there were none.
  buttonsWidth: number
}

interface ColoredWordsProps extends AnswerWordsProps {
  color: string
  quietColor: string
}

interface InkSweepProps extends AnswerWordsProps {
  colors: HoldColors
  rowWidth: number
}

// Stands where the buttons were, in the same height.
export function ApprovalAnswer({
  colors,
  buttonsWidth,
  ...answer
}: ApprovalAnswerProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isMotionReduced = useReducedMotion()

  const isJustApproved = answer.value == 'approved' && buttonsWidth > 0
  const showsInk = isJustApproved && isMotionReduced == false

  return (
    <View style={styles.row}>
      <ColoredWords
        {...answer}
        color={design.foreground}
        quietColor={design.mutedForeground}
      />

      {showsInk && (
        <InkSweep {...answer} colors={colors} rowWidth={buttonsWidth} />
      )}
    </View>
  )
}

function ColoredWords({
  value,
  words,
  timeLabel,
  color,
  quietColor,
}: ColoredWordsProps) {
  const styles = useStyles(createStyles)

  return (
    <>
      <View style={styles.mark}>
        {value == 'approved' && <CheckMark color={color} />}
        {value != 'approved' && <CloseIcon color={quietColor} width={14} />}
      </View>

      <View style={styles.wordsAndTime}>
        <Text style={[styles.words, { color }]}>{words}</Text>
        <Text style={[styles.time, { color: quietColor }]}>{timeLabel}</Text>
      </View>
    </>
  )
}

// The full button runs out over the whole row and leaves at its start. It
// carries its own light words and never fades, so every moment can be read.
function InkSweep({ colors, rowWidth, ...answer }: InkSweepProps) {
  const styles = useStyles(createStyles)
  const timeScale = useTimeScale()
  const rowSize = { width: rowWidth }

  const sweep = useAnimatedValue(0)

  useEffect(
    function sweepOnce() {
      const move = Animated.timing(sweep, {
        toValue: 1,
        duration: SWEEP_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: false,
      })

      move.start()
    },
    [sweep, timeScale],
  )

  const arrivingWidth = sweep.interpolate({
    inputRange: [0, 0.4],
    outputRange: ['60%', '100%'],
    extrapolate: 'clamp',
  })

  const leavingWidth = sweep.interpolate({
    inputRange: [0.5, 1],
    outputRange: ['100%', '0%'],
    extrapolate: 'clamp',
  })

  return (
    <Animated.View
      aria-hidden={true}
      pointerEvents="none"
      style={[styles.arrivingInk, { width: arrivingWidth }]}
    >
      <View style={[styles.inkPlace, rowSize]}>
        <Animated.View
          style={[
            styles.leavingInk,
            { backgroundColor: colors.plate, width: leavingWidth },
          ]}
        >
          <View style={[styles.row, styles.inkRow, rowSize]}>
            <ColoredWords
              {...answer}
              color={colors.ink}
              quietColor={colors.ink}
            />
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  )
}

const SWEEP_MILLISECONDS = 720

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flex: 1,
      height: design.controlHeightLarge,
      flexDirection: 'row',
      alignItems: 'center',
      overflow: 'hidden',
      gap: RAIL_GAP,
      paddingEnd: 14,
      borderRadius: design.radiusMedium,
      borderCurve: 'continuous',
      backgroundColor: design.secondary,
    },
    mark: {
      width: RAIL_WIDTH,
      alignItems: 'center',
    },
    // On a narrow card the time moves below the words, still in one button height.
    wordsAndTime: {
      flex: 1,
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'space-between',
      columnGap: 8,
    },
    words: {
      fontSize: design.labelSize,
      fontWeight: '600',
      lineHeight: design.labelSize + 4,
    },
    time: {
      fontSize: design.labelSize - 1,
      fontVariant: ['tabular-nums'],
      lineHeight: design.labelSize + 3,
    },
    arrivingInk: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 0,
      overflow: 'hidden',
    },
    inkPlace: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      end: 0,
    },
    leavingInk: {
      position: 'absolute',
      top: 0,
      bottom: 0,
      start: 0,
      overflow: 'hidden',
    },
    inkRow: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: 'auto',
      borderRadius: 0,
      backgroundColor: design.transparent,
    },
  })

  return styles
}

prepareStyles(createStyles)
