import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native'

import { prepareStyles, useStyles } from '../design/touchmade'
import { ScreenButton } from './screen-button'
import { useWelcomeWords, type WelcomeWords } from './welcome-screen-words'

interface WelcomeButtonsProps {
  words?: Partial<WelcomeWords> | undefined
  onStart?: (() => void) | undefined
  onSignIn?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// "Get started", and under it the way in for people with an account. A button
// without its function is left out.
export function WelcomeButtons({
  words: passedWords,
  onStart,
  onSignIn,
  style,
}: WelcomeButtonsProps) {
  const styles = useStyles(createStyles)
  const words = useWelcomeWords(passedWords)

  if (onStart == null && onSignIn == null) {
    return null
  }

  return (
    <View style={[styles.buttons, style]}>
      {onStart != null && (
        <ScreenButton label={words.start} onPress={onStart} />
      )}

      {onSignIn != null && (
        <ScreenButton label={words.signIn} variant="quiet" onPress={onSignIn} />
      )}
    </View>
  )
}

function createStyles() {
  const styles = StyleSheet.create({
    buttons: {
      gap: 4,
    },
  })

  return styles
}

prepareStyles(createStyles)
