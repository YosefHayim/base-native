import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Keyboard,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useStyles } from '../design/design-provider'
import {
  type ScreenAnswer,
  type ScreenProblem,
  useScreenSend,
} from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Text } from '../words-and-labels/text'
import { hasEmailShape } from './email-address'
import { suggestEmail } from './email-typo'
import { OtherWaysToSignIn } from './other-ways-to-sign-in'
import { ScreenButton } from './screen-button'
import { ScreenField } from './screen-field'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import {
  describeLengthRule,
  isEveryRuleMet,
  ScreenNewPasswordField,
} from './screen-new-password-field'
import type { OtherWaysProps } from './screen-other-ways'
import {
  englishSignUpScreenWords,
  type SignUpWords,
} from './sign-up-screen-words'

export type { SignUpWords } from './sign-up-screen-words'

interface NewAccount {
  name: string
  email: string
  password: string
}

interface SignUpScreenProps {
  // Return nothing when it worked, or the problem to show. Its field is
  // name, email or password.
  onSignUp: (newAccount: NewAccount) => ScreenAnswer | Promise<ScreenAnswer>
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
  const words = useWords('signUpScreen', englishSignUpScreenWords, passedWords)
  const styles = useStyles(createStyles)
  const nameField = useRef<TextInputInstance>(null)
  const emailField = useRef<TextInputInstance>(null)
  const passwordField = useRef<TextInputInstance>(null)

  const [typedName, setTypedName] = useState('')
  const [typedEmail, setTypedEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isEmailLeft, setIsEmailLeft] = useState(false)

  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  // Autofill often leaves a space at the end.
  const name = typedName.trim()
  const email = typedEmail.trim()
  const passwordRules = describeLengthRule(words.lengthRule)

  let nameProblem: string | null = null
  let emailProblem: string | null = null
  let passwordProblem: string | null = null
  let sendingProblem: string | null = null

  if (problem?.field == 'name') {
    nameProblem = problem.message
  } else if (problem?.field == 'email') {
    emailProblem = problem.message
  } else if (problem?.field == 'password') {
    passwordProblem = problem.message
  } else if (problem != null) {
    sendingProblem = problem.message
  }

  let meantEmail: string | null = null

  // Both stand in the line below the field.
  if (isEmailLeft && emailProblem == null) {
    meantEmail = suggestEmail(email)
  }

  useEffect(
    function showWhereTheProblemIs() {
      if (problem == null) {
        return
      }

      if (problem.field == 'name') {
        nameField.current?.focus()
      }

      if (problem.field == 'email') {
        emailField.current?.focus()
      }

      if (problem.field == 'password') {
        passwordField.current?.focus()
      }
    },
    [problem],
  )

  function typeName(nextName: string) {
    setTypedName(nextName)
    clearProblem()
  }

  function typeEmail(nextEmail: string) {
    setTypedEmail(nextEmail)
    setIsEmailLeft(false)
    clearProblem()
  }

  function typePassword(nextPassword: string) {
    setPassword(nextPassword)
    clearProblem()
  }

  function findFirstProblem(): ScreenProblem | null {
    if (name == '') {
      return { field: 'name', message: words.nameMissing }
    }

    if (email == '') {
      return { field: 'email', message: words.emailMissing }
    }

    if (hasEmailShape(email) == false) {
      return { field: 'email', message: words.emailIncomplete }
    }

    if (password == '') {
      return { field: 'password', message: words.passwordMissing }
    }

    if (isEveryRuleMet(password, passwordRules) == false) {
      return { field: 'password', message: words.passwordWeak }
    }

    return null
  }

  function createAccount() {
    const firstProblem = findFirstProblem()

    if (firstProblem != null) {
      setProblem(firstProblem)
      return
    }

    // The keyboard would hide the waiting button and the answer.
    Keyboard.dismiss()
    send(function askAppToSignUp() {
      return onSignUp({ name, email, password })
    })
  }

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

      <View style={styles.fields}>
        <ScreenField
          autoCapitalize="words"
          autoComplete="name"
          autoCorrect={false}
          keepsRoomForProblem
          label={words.name}
          problem={nameProblem}
          ref={nameField}
          returnKeyType="next"
          submitBehavior="submit"
          textContentType="name"
          value={typedName}
          onChangeText={typeName}
          onSubmitEditing={function goToEmail() {
            emailField.current?.focus()
          }}
        />

        <View style={styles.email}>
          <ScreenField
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            inputMode="email"
            keepsRoomForProblem
            label={words.email}
            placeholder={words.emailExample}
            problem={emailProblem}
            ref={emailField}
            returnKeyType="next"
            spellCheck={false}
            submitBehavior="submit"
            // The iPhone saves the new password together with this address.
            textContentType="username"
            value={typedEmail}
            onBlur={function leaveEmail() {
              setIsEmailLeft(true)
            }}
            onChangeText={typeEmail}
            onSubmitEditing={function goToPassword() {
              passwordField.current?.focus()
            }}
          />

          <View accessibilityLiveRegion="polite">
            {meantEmail != null && (
              <Pressable
                accessibilityRole="button"
                style={styles.meantEmail}
                onPress={function takeMeantEmail() {
                  typeEmail(meantEmail)
                }}
              >
                <Text numberOfLines={1} style={styles.quietWords}>
                  {words.didYouMean}{' '}
                  <Text style={styles.link}>{meantEmail}</Text>
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        <ScreenNewPasswordField
          label={words.password}
          password={password}
          problem={passwordProblem}
          ref={passwordField}
          rules={passwordRules}
          sendingProblem={sendingProblem}
          words={passedWords}
          onChangePassword={typePassword}
          onSubmit={createAccount}
        />
      </View>

      <View>
        <ScreenButton
          isWaiting={isSending}
          label={words.create}
          onPress={createAccount}
        />

        {(onTerms != null || onPrivacy != null) && (
          <View style={styles.agreement}>
            <Text style={[styles.quietWords, styles.agree]}>{words.agree}</Text>
            {onTerms != null && (
              <AgreementLink label={words.terms} onPress={onTerms} />
            )}
            {onPrivacy != null && (
              <AgreementLink label={words.privacy} onPress={onPrivacy} />
            )}
          </View>
        )}
      </View>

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

const TOUCH_SIDE = 44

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
    fields: {
      gap: 8,
    },
    // Its suggestion can be pressed in front of the next field.
    email: {
      zIndex: 1,
    },
    // Fills the line that stays free for a problem. The rest is room for a thumb.
    meantEmail: {
      position: 'absolute',
      bottom: -18,
      start: 0,
      maxWidth: '100%',
      minHeight: TOUCH_SIDE,
      justifyContent: 'flex-end',
      paddingBottom: 18,
    },
    quietWords: {
      color: design.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    link: {
      color: design.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
      textDecorationLine: 'underline',
    },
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
      paddingVertical: 8,
    },
    agreementLink: {
      minWidth: TOUCH_SIDE,
      minHeight: TOUCH_SIDE,
      alignItems: 'center',
      justifyContent: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
