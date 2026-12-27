import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Keyboard,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import { hasEmailShape } from './email-address'
import { suggestEmail } from './email-typo'
import { ScreenButton } from './screen-button'
import { ScreenField } from './screen-field'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import {
  describeLengthRule,
  isEveryRuleMet,
  type NewPasswordFieldWords,
  newPasswordFieldWords,
  ScreenNewPasswordField,
} from './screen-new-password-field'
import { OtherWays, type OtherWaysWords } from './screen-other-ways'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import {
  type ScreenAnswer,
  type ScreenProblem,
  useScreenSend,
} from './use-screen-send'

export interface SignUpWords extends NewPasswordFieldWords, OtherWaysWords {
  back: string
  title: string
  haveAccount: string
  signIn: string
  name: string
  email: string
  emailExample: string
  // Stands before the repaired address: "Did you mean noa@gmail.com".
  didYouMean: string
  lengthRule: string
  create: string
  // Stands before the two links.
  agree: string
  terms: string
  privacy: string
  nameMissing: string
  emailMissing: string
  emailIncomplete: string
  passwordMissing: string
  passwordWeak: string
  failed: string
}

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
  onApple?: (() => void) | undefined
  onGoogle?: (() => void) | undefined
}

const DEFAULT_WORDS: SignUpWords = {
  ...newPasswordFieldWords,
  back: 'Back',
  title: 'Create your account',
  haveAccount: 'Already have one?',
  signIn: 'Sign in',
  name: 'Name',
  email: 'Email',
  emailExample: 'you@example.com',
  didYouMean: 'Did you mean',
  lengthRule: 'At least 8 characters',
  create: 'Create account',
  agree: 'By joining you agree to our',
  terms: 'Terms',
  privacy: 'Privacy policy',
  or: 'or',
  apple: 'Continue with Apple',
  google: 'Continue with Google',
  passkey: 'Use a passkey',
  nameMissing: 'Type your name',
  emailMissing: 'Type your email',
  emailIncomplete: 'Check your email, it looks unfinished',
  passwordMissing: 'Choose a password',
  passwordWeak: 'This password needs a little more',
  failed:
    "We couldn't create your account. Check your connection and try again.",
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

export function SignUpScreen({
  onSignUp,
  words: ownWords,
  picture,
  insets = NO_INSETS,
  style,
  onBack,
  onSignIn,
  onTerms,
  onPrivacy,
  onApple,
  onGoogle,
}: SignUpScreenProps) {
  const words = { ...DEFAULT_WORDS, ...ownWords }
  const looks = useLooks(describeLooks)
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
  let screenProblem: string | null = null

  if (problem?.field == 'name') {
    nameProblem = problem.message
  } else if (problem?.field == 'email') {
    emailProblem = problem.message
  } else if (problem?.field == 'password') {
    passwordProblem = problem.message
  } else if (problem != null) {
    screenProblem = problem.message
  }

  let meantEmail: string | null = null

  if (isEmailLeft) {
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

      // The other systems read a changed message by themselves.
      if (Platform.OS == 'ios') {
        AccessibilityInfo.announceForAccessibility(problem.message)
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
      backLabel={words.back}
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
          style={looks.signIn}
          onPress={onSignIn}
        >
          <Text style={looks.signInWords}>
            {words.haveAccount}{' '}
            <Text style={looks.signInLink}>{words.signIn}</Text>
          </Text>
        </Pressable>
      )}

      <View style={looks.fields}>
        <ScreenField
          autoCapitalize="words"
          autoComplete="name"
          autoCorrect={false}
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

        <View>
          <ScreenField
            autoCapitalize="none"
            autoComplete="email"
            autoCorrect={false}
            inputMode="email"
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
                style={looks.meantEmail}
                onPress={function takeMeantEmail() {
                  typeEmail(meantEmail)
                }}
              >
                <Text style={looks.quietWords}>
                  {words.didYouMean}{' '}
                  <Text style={looks.link}>{meantEmail}</Text>
                </Text>
              </Pressable>
            )}
          </View>
        </View>

        <ScreenNewPasswordField
          password={password}
          problem={passwordProblem}
          ref={passwordField}
          rules={passwordRules}
          words={words}
          onChangePassword={typePassword}
          onSubmit={createAccount}
        />
      </View>

      <View>
        <View accessibilityLiveRegion="polite">
          {screenProblem != null && (
            <Text style={looks.problem}>{screenProblem}</Text>
          )}
        </View>

        <ScreenButton
          isWaiting={isSending}
          label={words.create}
          onPress={createAccount}
        />

        {(onTerms != null || onPrivacy != null) && (
          <View style={looks.agreement}>
            <Text style={[looks.quietWords, looks.agree]}>{words.agree}</Text>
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
        <OtherWays
          disabled={isSending}
          words={words}
          onApple={onApple}
          onGoogle={onGoogle}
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
  const looks = useLooks(describeLooks)

  return (
    <Pressable
      accessibilityRole="link"
      style={looks.agreementLink}
      onPress={onPress}
    >
      <Text style={looks.link}>{label}</Text>
    </Pressable>
  )
}

const TOUCH_SIDE = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    // Belongs to the title, so it stands closer than the parts of the form.
    signIn: {
      minHeight: TOUCH_SIDE,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      marginTop: -28,
      marginBottom: -12,
    },
    signInWords: {
      color: theme.mutedForeground,
      fontSize: 16,
      lineHeight: 23,
    },
    signInLink: {
      color: theme.foreground,
      fontWeight: '600',
    },
    fields: {
      gap: 16,
    },
    meantEmail: {
      minHeight: TOUCH_SIDE,
      justifyContent: 'center',
    },
    quietWords: {
      color: theme.mutedForeground,
      fontSize: 13,
      lineHeight: 18,
    },
    link: {
      color: theme.foreground,
      fontSize: 13,
      fontWeight: '500',
      lineHeight: 18,
      textDecorationLine: 'underline',
    },
    problem: {
      paddingBottom: 12,
      color: theme.destructive,
      fontSize: 14,
      lineHeight: 20,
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

  return looks
}

prepareLooks(describeLooks)
