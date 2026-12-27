import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import { hasEmailShape } from './email-address'
import { Icon } from './icon'
import { ScreenButton } from './screen-button'
import { ScreenField } from './screen-field'
import { ScreenFrame, type ScreenInsets } from './screen-frame'
import { OtherWays, type OtherWaysWords } from './screen-other-ways'
import { Text } from './text'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'
import { type ScreenAnswer, useScreenSend } from './use-screen-send'

export interface SignInWords extends OtherWaysWords {
  back: string
  title: string
  email: string
  emailExample: string
  password: string
  showPassword: string
  hidePassword: string
  forgot: string
  // Takes the place of "forgot" after a wrong password. {email} becomes the typed email.
  resetFor: string
  signIn: string
  newHere: string
  signUp: string
  emailMissing: string
  emailIncomplete: string
  passwordMissing: string
  failed: string
}

const DEFAULT_WORDS: SignInWords = {
  back: 'Back',
  title: 'Welcome back',
  email: 'Email',
  emailExample: 'you@example.com',
  password: 'Password',
  showPassword: 'Show password',
  hidePassword: 'Hide password',
  forgot: 'Forgot password?',
  resetFor: 'Reset it for {email}',
  signIn: 'Sign in',
  or: 'or',
  apple: 'Continue with Apple',
  google: 'Continue with Google',
  passkey: 'Use a passkey',
  newHere: 'New here?',
  signUp: 'Create an account',
  emailMissing: 'Type your email',
  emailIncomplete: 'Check your email, it looks unfinished',
  passwordMissing: 'Type your password',
  failed: "We couldn't sign you in. Check your connection and try again.",
}

const NO_INSETS: ScreenInsets = { top: 0, bottom: 0 }

interface SignInScreenProps {
  defaultEmail?: string
  words?: Partial<SignInWords>
  picture?: ReactNode
  insets?: ScreenInsets
  style?: StyleProp<ViewStyle>
  onSignIn: (typed: {
    email: string
    password: string
  }) => ScreenAnswer | Promise<ScreenAnswer>
  onForgotPassword?: ((email: string) => void) | undefined
  onSignUp?: (() => void) | undefined
  onApple?: (() => void) | undefined
  onGoogle?: (() => void) | undefined
  onPasskey?: (() => void) | undefined
  onBack?: (() => void) | undefined
}

export function SignInScreen({
  defaultEmail = '',
  words: ownWords,
  picture,
  insets = NO_INSETS,
  style,
  onSignIn,
  onForgotPassword,
  onSignUp,
  onApple,
  onGoogle,
  onPasskey,
  onBack,
}: SignInScreenProps) {
  const words = { ...DEFAULT_WORDS, ...ownWords }
  const looks = useLooks(describeLooks)
  const emailField = useRef<TextInputInstance>(null)
  const passwordField = useRef<TextInputInstance>(null)

  const [typedEmail, setTypedEmail] = useState(defaultEmail)
  const [password, setPassword] = useState('')
  const [isPasswordShown, setIsPasswordShown] = useState(false)
  const [wasPasswordWrong, setWasPasswordWrong] = useState(false)

  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  // Autofill often leaves a space after the email.
  const email = typedEmail.trim()

  let emailProblem: string | null = null
  let passwordProblem: string | null = null
  let screenProblem: string | null = null

  if (problem?.field == 'email') {
    emailProblem = problem.message
  } else if (problem?.field == 'password') {
    passwordProblem = problem.message
  } else if (problem != null) {
    screenProblem = problem.message
  }

  let forgotWords = words.forgot

  if (wasPasswordWrong && email != '') {
    forgotWords = words.resetFor.split('{email}').join(email)
  }

  useEffect(
    function showWhereTheProblemIs() {
      if (problem == null) {
        return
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

  function typeEmail(nextEmail: string) {
    setTypedEmail(nextEmail)
    clearProblem()
  }

  function typePassword(nextPassword: string) {
    setPassword(nextPassword)
    clearProblem()
  }

  function goToPassword() {
    passwordField.current?.focus()
  }

  async function askAppToSignIn() {
    const foundProblem = await onSignIn({ email, password })

    if (foundProblem?.field == 'password') {
      setWasPasswordWrong(true)
    }

    return foundProblem
  }

  function signIn() {
    if (email == '') {
      setProblem({ field: 'email', message: words.emailMissing })
      return
    }

    if (hasEmailShape(email) == false) {
      setProblem({ field: 'email', message: words.emailIncomplete })
      return
    }

    if (password == '') {
      setProblem({ field: 'password', message: words.passwordMissing })
      return
    }

    send(askAppToSignIn)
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
      <View>
        <ScreenField
          autoCapitalize="none"
          autoComplete="username"
          autoCorrect={false}
          inputMode="email"
          label={words.email}
          placeholder={words.emailExample}
          problem={emailProblem}
          ref={emailField}
          returnKeyType="next"
          spellCheck={false}
          submitBehavior="submit"
          textContentType="username"
          value={typedEmail}
          onChangeText={typeEmail}
          onSubmitEditing={goToPassword}
        />

        <View style={looks.password}>
          <ScreenField
            autoCapitalize="none"
            autoComplete="current-password"
            autoCorrect={false}
            end={
              <EyeButton
                isShown={isPasswordShown}
                words={words}
                onChange={setIsPasswordShown}
              />
            }
            label={words.password}
            problem={passwordProblem}
            ref={passwordField}
            returnKeyType="go"
            secureTextEntry={isPasswordShown == false}
            spellCheck={false}
            submitBehavior="submit"
            textContentType="password"
            value={password}
            onChangeText={typePassword}
            onSubmitEditing={signIn}
          />
        </View>

        {onForgotPassword != null && (
          <Pressable
            accessibilityRole="button"
            style={looks.link}
            onPress={function forgetPassword() {
              onForgotPassword(email)
            }}
          >
            <Text style={looks.linkWords}>{forgotWords}</Text>
          </Pressable>
        )}

        <View accessibilityLiveRegion="polite">
          {screenProblem != null && (
            <Text style={looks.problem}>{screenProblem}</Text>
          )}
        </View>

        <View style={looks.signIn}>
          <ScreenButton
            isWaiting={isSending}
            label={words.signIn}
            onPress={signIn}
          />
        </View>
      </View>

      <OtherWays
        disabled={isSending}
        words={words}
        onApple={onApple}
        onGoogle={onGoogle}
        onPasskey={onPasskey}
      />

      {onSignUp != null && (
        <View style={[looks.end, { paddingBottom: insets.bottom }]}>
          <Pressable
            accessibilityRole="button"
            style={looks.signUp}
            onPress={onSignUp}
          >
            <Text style={looks.newHere}>
              {words.newHere}{' '}
              <Text style={looks.linkWords}>{words.signUp}</Text>
            </Text>
          </Pressable>
        </View>
      )}
    </ScreenFrame>
  )
}

interface EyeButtonProps {
  isShown: boolean
  words: SignInWords
  onChange: (isShown: boolean) => void
}

function EyeButton({ isShown, words, onChange }: EyeButtonProps) {
  const theme = useTheme()
  const looks = useLooks(describeLooks)

  let label = words.showPassword
  let iconName: 'eye' | 'eye-off' = 'eye'

  if (isShown) {
    label = words.hidePassword
    iconName = 'eye-off'
  }

  // In a browser, a press would take the cursor out of the field.
  function keepCursor(event: { preventDefault: () => void }) {
    event.preventDefault()
  }

  return (
    <View onPointerDown={keepCursor}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        style={looks.eye}
        onPress={function changeShown() {
          onChange(isShown == false)
        }}
      >
        <Icon
          color={theme.mutedForeground}
          height={20}
          name={iconName}
          width={20}
        />
      </Pressable>
    </View>
  )
}

const TOUCH_SIDE = 44

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    password: {
      marginTop: 12,
    },
    eye: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
    },
    link: {
      minHeight: TOUCH_SIDE,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      paddingVertical: 10,
    },
    linkWords: {
      color: theme.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
    problem: {
      marginTop: 8,
      color: theme.destructive,
      fontSize: 15,
      lineHeight: 21,
    },
    signIn: {
      marginTop: 12,
    },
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
      color: theme.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
  })

  return looks
}

prepareLooks(describeLooks)
