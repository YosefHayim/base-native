import {
  ActivityIndicator,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { Text } from '../words-and-labels/text/text'
import { writeSecondsLeft } from './use-resend-wait'

export interface ScreenSendAgainWords {
  sendAgain: string
  // Takes the time that is left, such as 0:24.
  sendAgainIn: (timeLeft: string) => string
  otherEmail: string
}

interface ScreenSendAgainProps {
  words: ScreenSendAgainWords
  secondsLeft: number
  isSending: boolean
  // For a screen whose words stand in the middle.
  isCentered?: boolean
  onSendAgain: () => void
  onOtherEmail?: (() => void) | undefined
}

interface QuietLinkProps {
  label: string
  onPress: () => void
}

// What someone needs when the email doesn't come: send it again, or a different address.
export function ScreenSendAgain({
  words,
  secondsLeft,
  isSending,
  isCentered = false,
  onSendAgain,
  onOtherEmail,
}: ScreenSendAgainProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)
  const isCounting = secondsLeft > 0
  const canSendAgain = isCounting == false && isSending == false

  return (
    <View style={[styles.row, isCentered && styles.centeredRow]}>
      {isCounting && isSending == false && (
        <View style={styles.link}>
          <Text style={styles.counting}>
            {words.sendAgainIn(writeSecondsLeft(secondsLeft))}
          </Text>
        </View>
      )}

      {isSending && (
        <View style={styles.link}>
          <ActivityIndicator color={design.mutedForeground} />
        </View>
      )}

      {canSendAgain && (
        <QuietLink label={words.sendAgain} onPress={onSendAgain} />
      )}

      {onOtherEmail != null && (
        <QuietLink label={words.otherEmail} onPress={onOtherEmail} />
      )}
    </View>
  )
}

function QuietLink({ label, onPress }: QuietLinkProps) {
  const styles = useStyles(createStyles)

  function pickLinkLook({ pressed }: PressableStateCallbackType) {
    return [styles.link, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLinkLook}
      onPress={onPress}
    >
      <Text style={styles.linkWords}>{label}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    row: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      columnGap: 24,
    },
    centeredRow: {
      justifyContent: 'center',
    },
    link: {
      minHeight: 44,
      justifyContent: 'center',
    },
    pressed: {
      opacity: 0.6,
    },
    linkWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
    },
    counting: {
      color: design.mutedForeground,
      fontSize: 15,
      fontVariant: ['tabular-nums'],
    },
  })

  return styles
}

prepareStyles(createStyles)
