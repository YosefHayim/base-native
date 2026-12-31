import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../design/design/design'
import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { type SignInWords, useSignInWords } from './sign-in-screen/words'

interface SignUpLinkProps {
  words?: Partial<SignInWords> | undefined
  insets?: ScreenInsets
  // Without it, nothing is shown.
  onPress?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// "New here? Create an account", at the bottom of the page.
export function SignUpLink({
  words: passedWords,
  insets = NO_INSETS,
  onPress,
  style,
}: SignUpLinkProps) {
  const styles = useStyles(createStyles)
  const words = useSignInWords(passedWords)

  if (onPress == null) {
    return null
  }

  return (
    <View style={[styles.end, { paddingBottom: insets.bottom }, style]}>
      <Pressable
        accessibilityRole="button"
        style={styles.signUp}
        onPress={onPress}
      >
        <Text style={styles.newHere}>
          {words.newHere} <Text style={styles.signUpWords}>{words.signUp}</Text>
        </Text>
      </Pressable>
    </View>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Rests at the bottom of a tall screen, and scrolls with the rest on a short one.
    end: {
      marginTop: 'auto',
    },
    signUp: {
      minHeight: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    newHere: {
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
    signUpWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
  })

  return styles
}

prepareStyles(createStyles)
