import {
  ActivityIndicator,
  Pressable,
  type PressableStateCallbackType,
  StyleSheet,
  View,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareLooks, useDesign, useLooks } from '../design/design-provider'
import { Text } from '../words-and-labels/text'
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
  const looks = useLooks(describeLooks)
  const isCounting = secondsLeft > 0
  const canSendAgain = isCounting == false && isSending == false

  return (
    <View style={[looks.row, isCentered && looks.centeredRow]}>
      {isCounting && isSending == false && (
        <View style={looks.link}>
          <Text style={looks.counting}>
            {words.sendAgainIn(writeSecondsLeft(secondsLeft))}
          </Text>
        </View>
      )}

      {isSending && (
        <View style={looks.link}>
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
  const looks = useLooks(describeLooks)

  function pickLinkLook({ pressed }: PressableStateCallbackType) {
    return [looks.link, pressed && looks.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      style={pickLinkLook}
      onPress={onPress}
    >
      <Text style={looks.linkWords}>{label}</Text>
    </Pressable>
  )
}

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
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

  return looks
}

prepareLooks(describeLooks)
