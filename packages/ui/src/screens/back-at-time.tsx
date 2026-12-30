import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text'
import { useBackAtClock } from './back-at-time-parts'
import { type ProblemWords, useProblemWords } from './problem-screen-words'

interface BackAtTimeProps {
  // When the maintenance ends. Without it, nothing is shown.
  backAt?: Date | undefined
  // Runs once that time has come, for example to check again.
  onTimeReached?: (() => void) | undefined
  words?: Partial<ProblemWords> | undefined
  style?: StyleProp<ViewStyle>
}

// "Back at 14:30", and how many minutes that is from now.
export function BackAtTime({ backAt, ...settings }: BackAtTimeProps) {
  if (backAt == null) {
    return null
  }

  return <RunningClock backAt={backAt} {...settings} />
}

interface RunningClockProps extends Omit<BackAtTimeProps, 'backAt'> {
  backAt: Date
}

const EMPTY_LINE = '\u00a0'

function RunningClock({
  backAt,
  onTimeReached,
  words: passedWords,
  style,
}: RunningClockProps) {
  const appWords = useProblemWords()
  const words = { ...appWords, ...passedWords }
  const styles = useStyles(createStyles)
  const { backAtTime, minutesLeft } = useBackAtClock({ backAt, onTimeReached })

  // The two lines keep their room, so nothing jumps when the time comes in.
  if (backAtTime == null) {
    return (
      <View style={[styles.backAt, style]}>
        <Text style={styles.backAtTime}>{EMPTY_LINE}</Text>
        <Text style={styles.minutesLeft}>{EMPTY_LINE}</Text>
      </View>
    )
  }

  return (
    <View style={[styles.backAt, style]}>
      <Text style={styles.backAtTime}>{words.backAt(backAtTime)}</Text>
      {minutesLeft > 0 && (
        <Text style={styles.minutesLeft}>{words.minutesLeft(minutesLeft)}</Text>
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    backAt: {
      alignItems: 'center',
      gap: 2,
      paddingVertical: 16,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderColor: design.border,
    },
    backAtTime: {
      color: design.foreground,
      fontSize: 20,
      fontVariant: ['tabular-nums'],
      fontWeight: '600',
      letterSpacing: -0.3,
      lineHeight: 26,
    },
    minutesLeft: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
