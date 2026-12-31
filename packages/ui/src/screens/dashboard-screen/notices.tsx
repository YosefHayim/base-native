// What the dashboard says when something didn't arrive.
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design'
import {
  type Design,
  prepareStyles,
  useDesign,
  useStyles,
} from '../design/touchmade'
import { CloudIcon } from '../icons/single/cloud-glyph'
import { Text } from '../words-and-labels/text'
import type { DashboardPart } from './dashboard-screen-parts'
import type { DashboardWords } from './dashboard-screen-words'

interface FailedLineProps {
  part: DashboardPart
  words: DashboardWords
  style?: StyleProp<ViewStyle>
}

export function FailedLine({ part, words, style }: FailedLineProps) {
  const styles = useStyles(createStyles)

  return (
    <View accessibilityLiveRegion="polite" style={[styles.failed, style]}>
      <Text style={styles.failedWords}>{words.partFailed(part.title)}</Text>
      {part.onRetry != null && (
        <RetryButton label={words.tryAgain} onPress={part.onRetry} />
      )}
    </View>
  )
}

interface StaleLineProps {
  reason: string
  updatedAt: string | undefined
  words: DashboardWords
  onRetry: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// Old numbers are better than none, as long as they say how old they are.
export function StaleLine({
  reason,
  updatedAt,
  words,
  onRetry,
  style,
}: StaleLineProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  let sentence = reason

  if (updatedAt != null) {
    sentence = `${reason} · ${words.updated(updatedAt)}`
  }

  return (
    <View accessibilityLiveRegion="polite" style={[styles.stale, style]}>
      <CloudIcon color={design.mutedForeground} height={18} width={18} />
      <Text style={styles.staleWords}>{sentence}</Text>
      {onRetry != null && (
        <RetryButton label={words.tryAgain} onPress={onRetry} />
      )}
    </View>
  )
}

interface RetryButtonProps {
  label: string
  onPress: () => void
  style?: StyleProp<ViewStyle>
}

function RetryButton({ label, onPress, style }: RetryButtonProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={[styles.retry, style]}
      onPress={onPress}
    >
      <Text style={styles.retryWords}>{label}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    failed: {
      minHeight: 64,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 14,
      borderTopWidth: 1,
      borderColor: design.border,
    },
    failedWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 22,
    },
    stale: {
      minHeight: TOUCH_SIDE,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
      marginTop: 8,
    },
    staleWords: {
      flex: 1,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
    },
    retry: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'flex-end',
      justifyContent: 'center',
    },
    retryWords: {
      color: design.foreground,
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
