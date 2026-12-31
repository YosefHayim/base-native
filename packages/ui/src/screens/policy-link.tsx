import {
  Pressable,
  type PressableStateCallbackType,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'

import { type Design, prepareStyles, useStyles } from '../design/touchmade'
import { Text } from '../words-and-labels/text/text'
import {
  type PrivacyChoicesWords,
  usePrivacyChoicesWords,
} from './privacy-choices-screen/words'

interface PolicyLinkProps {
  words?: Partial<PrivacyChoicesWords> | undefined
  // Without it, nothing is shown.
  onPress?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// "Read the privacy policy"
export function PolicyLink({
  words: passedWords,
  onPress,
  style,
}: PolicyLinkProps) {
  const styles = useStyles(createStyles)
  const words = usePrivacyChoicesWords(passedWords)

  if (onPress == null) {
    return null
  }

  function pickLook({ pressed }: PressableStateCallbackType) {
    return [styles.policy, style, pressed && styles.pressed]
  }

  return (
    <Pressable
      accessibilityLabel={words.policy}
      accessibilityRole="link"
      style={pickLook}
      onPress={onPress}
    >
      <Text style={styles.policyWords}>{words.policy}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    policy: {
      minHeight: 44,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      marginTop: -12,
    },
    pressed: {
      opacity: 0.6,
    },
    policyWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 20,
    },
  })

  return styles
}

prepareStyles(createStyles)
