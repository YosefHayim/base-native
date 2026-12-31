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
import { type SignUpWords, useSignUpWords } from './sign-up-screen/words'

interface AgreementLineProps {
  words?: Partial<SignUpWords> | undefined
  // A link without its function is left out. With neither, nothing is shown.
  onTerms?: (() => void) | undefined
  onPrivacy?: (() => void) | undefined
  style?: StyleProp<ViewStyle>
}

// "By joining you agree to our Terms, Privacy policy".
export function AgreementLine({
  words: passedWords,
  onTerms,
  onPrivacy,
  style,
}: AgreementLineProps) {
  const styles = useStyles(createStyles)
  const words = useSignUpWords(passedWords)

  if (onTerms == null && onPrivacy == null) {
    return null
  }

  return (
    <View style={[styles.agreement, style]}>
      <Text style={styles.agree}>{words.agree}</Text>
      {onTerms != null && (
        <AgreementLink label={words.terms} onPress={onTerms} />
      )}
      {onPrivacy != null && (
        <AgreementLink label={words.privacy} onPress={onPrivacy} />
      )}
    </View>
  )
}

interface AgreementLinkProps {
  label: string
  onPress: () => void
}

function AgreementLink({ label, onPress }: AgreementLinkProps) {
  const styles = useStyles(createStyles)

  return (
    <Pressable
      accessibilityRole="link"
      style={styles.agreementLink}
      onPress={onPress}
    >
      <Text style={styles.link}>{label}</Text>
    </Pressable>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    agreement: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: 8,
      marginTop: 4,
      marginBottom: -12,
    },
    // Keeps long words, which push the links to a second line, off the button.
    agree: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
      paddingVertical: 8,
    },
    agreementLink: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
    link: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
      textDecorationLine: 'underline',
    },
  })

  return styles
}

prepareStyles(createStyles)
