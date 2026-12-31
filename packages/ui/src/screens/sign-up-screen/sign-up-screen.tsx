import { type ReactNode, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native'
import { TOUCH_SIDE } from '../../design/design/design'
import { type Design, prepareStyles, useStyles } from '../../design/touchmade'
import { Text } from '../../words-and-labels/text/text'
import { OtherWaysToSignIn } from '../other-ways-to-sign-in'
import { ScreenFrame } from '../screen-frame'
import { NO_INSETS, type ScreenInsets } from '../screen-insets'
import type { OtherWaysProps } from '../screen-other-ways'
import type { SignUpFormProps } from '../sign-up-form/parts'
import { SignUpForm } from '../sign-up-form/sign-up-form'
import { type SignUpWords, useSignUpWords } from './words'

export type { SignUpWords } from './words'

interface SignUpScreenProps {
  // Return nothing when it worked, or the problem to show. Its field is
  // name, email or password.
  onSignUp: SignUpFormProps['onSignUp']
  words?: Partial<SignUpWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onBack?: (() => void) | undefined
  onSignIn?: (() => void) | undefined
  onTerms?: (() => void) | undefined
  onPrivacy?: (() => void) | undefined
  // Such as ['apple', 'google']. One button for each, in this order.
  ways?: OtherWaysProps['ways']
  onSignInWith?: OtherWaysProps['onSignInWith']
}

export function SignUpScreen({
  onSignUp,
  words: passedWords,
  picture,
  insets = NO_INSETS,
  style,
  onBack,
  onSignIn,
  onTerms,
  onPrivacy,
  ways,
  onSignInWith,
}: SignUpScreenProps) {
  const words = useSignUpWords(passedWords)
  const styles = useStyles(createStyles)
  // While the form sends, the other ways wait too.
  const [isSending, setIsSending] = useState(false)

  // Each part below is one area. To take an area out, delete it.
  return (
    <ScreenFrame
      words={{ back: words.back }}
      insets={insets}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      {onSignIn != null && (
        <Pressable
          accessibilityRole="button"
          disabled={isSending}
          style={styles.signIn}
          onPress={onSignIn}
        >
          <Text style={styles.signInWords}>
            {words.haveAccount}{' '}
            <Text style={styles.signInLink}>{words.signIn}</Text>
          </Text>
        </Pressable>
      )}

      <SignUpForm
        words={passedWords}
        onSignUp={onSignUp}
        onTerms={onTerms}
        onPrivacy={onPrivacy}
        onSendingChange={setIsSending}
      />

      <View style={{ paddingBottom: insets.bottom }}>
        <OtherWaysToSignIn
          disabled={isSending}
          words={passedWords}
          ways={ways}
          onSignInWith={onSignInWith}
        />
      </View>
    </ScreenFrame>
  )
}

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    // Belongs to the title, so it stands closer than the parts of the form.
    signIn: {
      minHeight: TOUCH_SIDE,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      marginTop: -28,
      marginBottom: -12,
    },
    signInWords: {
      color: design.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    signInLink: {
      color: design.foreground,
      fontWeight: '600',
    },
  })

  return styles
}

prepareStyles(createStyles)
