import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'
import type { Design } from '../design/design'
import { prepareStyles, useDesign, useStyles } from '../design/design-provider'
import { drawInsideRing } from '../design/inside-ring'
import { type ScreenAnswer, useScreenSend } from '../hooks/use-screen-send'
import { useWords } from '../hooks/use-words'
import { Icon } from '../icons/icon'
import { Text } from '../words-and-labels/text'
import { hasEmailShape } from './email-address'
import { ScreenButton } from './screen-button'
import { ScreenField } from './screen-field'
import { ScreenFrame } from './screen-frame'
import { NO_INSETS, type ScreenInsets } from './screen-insets'
import { OtherWays } from './screen-other-ways'
import {
  englishSignInScreenWords,
  type SignInWords,
} from './sign-in-screen-words'

export type { SignInWords } from './sign-in-screen-words'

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
  words: passedWords,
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
  const words = useWords('signInScreen', englishSignInScreenWords, passedWords)
  const styles = useStyles(createStyles)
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
  let sendingProblem: string | null = null

  if (problem?.field == 'email') {
    emailProblem = problem.message
  } else if (problem?.field == 'password') {
    passwordProblem = problem.message
  } else if (problem != null) {
    sendingProblem = problem.message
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
      words={{ back: words.back }}
      insets={insets}
      picture={picture}
      style={style}
      title={words.title}
      onBack={onBack}
    >
      <View style={styles.form}>
        <ScreenField
          autoCapitalize="none"
          autoComplete="username"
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
          textContentType="username"
          value={typedEmail}
          onChangeText={typeEmail}
          onSubmitEditing={goToPassword}
        />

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
          keepsRoomForProblem
          label={words.password}
          problem={passwordProblem}
          ref={passwordField}
          returnKeyType="go"
          secureTextEntry={isPasswordShown == false}
          sendingProblem={sendingProblem}
          spellCheck={false}
          submitBehavior="submit"
          textContentType="password"
          value={password}
          onChangeText={typePassword}
          onSubmitEditing={signIn}
        />

        {onForgotPassword != null && (
          <Pressable
            accessibilityRole="button"
            style={styles.link}
            onPress={function forgetPassword() {
              onForgotPassword(email)
            }}
          >
            <Text style={styles.linkWords}>{forgotWords}</Text>
          </Pressable>
        )}

        <View style={styles.signIn}>
          <ScreenButton
            isWaiting={isSending}
            label={words.signIn}
            onPress={signIn}
          />
        </View>
      </View>

      <OtherWays
        disabled={isSending}
        words={passedWords}
        onApple={onApple}
        onGoogle={onGoogle}
        onPasskey={onPasskey}
      />

      {onSignUp != null && (
        <View style={[styles.end, { paddingBottom: insets.bottom }]}>
          <Pressable
            accessibilityRole="button"
            style={styles.signUp}
            onPress={onSignUp}
          >
            <Text style={styles.newHere}>
              {words.newHere}{' '}
              <Text style={styles.linkWords}>{words.signUp}</Text>
            </Text>
          </Pressable>
        </View>
      )}
    </ScreenFrame>
  )
}

interface EyeButtonProps {
  isShown: boolean
  words: Pick<SignInWords, 'showPassword' | 'hidePassword'>
  onChange: (isShown: boolean) => void
}

function EyeButton({ isShown, words, onChange }: EyeButtonProps) {
  const design = useDesign()
  const styles = useStyles(createStyles)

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
        style={styles.eye}
        onPress={function changeShown() {
          onChange(isShown == false)
        }}
      >
        <Icon
          color={design.mutedForeground}
          height={20}
          name={iconName}
          width={20}
        />
      </Pressable>
    </View>
  )
}

const TOUCH_SIDE = 44

function createStyles(design: Design) {
  const styles = StyleSheet.create({
    form: {
      gap: 8,
    },
    eye: {
      width: 50,
      height: 50,
      alignItems: 'center',
      justifyContent: 'center',
      ...drawInsideRing(design.radiusLarge),
    },
    link: {
      // The line that stays free for a problem already parts it from the field.
      marginTop: -14,
      minHeight: TOUCH_SIDE,
      alignSelf: 'flex-start',
      justifyContent: 'center',
      paddingVertical: 10,
    },
    linkWords: {
      color: design.foreground,
      fontSize: 15,
      fontWeight: '600',
      lineHeight: 21,
    },
    signIn: {
      marginTop: 4,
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
      color: design.mutedForeground,
      fontSize: 15,
      lineHeight: 21,
      textAlign: 'center',
    },
  })

  return styles
}

prepareStyles(createStyles)
