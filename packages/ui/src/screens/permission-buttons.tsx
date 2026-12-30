import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import type { ScreenAnswer } from '../hooks/use-screen-send'
import { Text } from '../words-and-labels/text'
import {
  type AskPermissionWords,
  useAskPermissionWords,
} from './ask-permission-screen-words'
import { useAskPhone } from './permission-buttons-parts'
import { ScreenButton } from './screen-button'

interface PermissionButtonsProps {
  // Opens the phone's own question. Your app shows the next screen after it.
  onAllow: () => ScreenAnswer | Promise<ScreenAnswer>
  // The person said no before, so the phone doesn't ask again.
  blocked?: boolean
  onOpenSettings?: (() => void) | undefined
  // Only shows when it is blocked, so nobody is stuck.
  onGoWithout?: (() => void) | undefined
  // "Not now". Apple allows it for notifications only.
  onLater?: (() => void) | undefined
  words?: Partial<AskPermissionWords> | undefined
  style?: StyleProp<ViewStyle>
}

// What stands at the bottom: a note, then the button that asks the phone, or the
// way to Settings once it is blocked.
export function PermissionButtons({
  onAllow,
  blocked = false,
  onOpenSettings,
  onGoWithout,
  onLater,
  words: passedWords,
  style,
}: PermissionButtonsProps) {
  const words = useAskPermissionWords(passedWords)
  const styles = useStyles(createStyles)
  const { isSending, problem, askThePhone } = useAskPhone({
    failedWords: words.failed,
    onAllow,
  })

  return (
    <View style={style}>
      <View accessibilityLiveRegion="polite">
        {problem != null && (
          <Text style={styles.problem}>{problem.message}</Text>
        )}
      </View>

      {blocked == false && problem == null && (
        <Text style={styles.next}>{words.next}</Text>
      )}

      {blocked == false && (
        <ScreenButton
          isWaiting={isSending}
          label={words.goOn}
          onPress={askThePhone}
        />
      )}

      {blocked && onOpenSettings != null && (
        <ScreenButton label={words.openSettings} onPress={onOpenSettings} />
      )}

      {blocked && onGoWithout != null && (
        <ScreenButton
          label={words.goWithout}
          variant="quiet"
          onPress={onGoWithout}
        />
      )}

      {blocked == false && onLater != null && (
        <ScreenButton
          disabled={isSending}
          label={words.later}
          variant="quiet"
          onPress={onLater}
        />
      )}
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    problem: {
      paddingBottom: 12,
      color: design.destructiveInk,
      fontSize: 14,
      lineHeight: 20,
    },
    next: {
      paddingBottom: 12,
      color: design.mutedForeground,
      fontSize: 14,
      lineHeight: 20,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
