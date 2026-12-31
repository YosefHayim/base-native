// The workings of the sign in form: what is typed, the checks, the sending, the
// cursor and the eye. How it looks is in sign-in-form.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Pressable,
  type StyleProp,
  type TextInputInstance,
  View,
  type ViewStyle,
} from 'react-native'

import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import { hasEmailShape } from '../email-address'
import { type SignInWords, useSignInWords } from '../sign-in-screen/words'

export interface SignInFormProps {
  defaultEmail?: string
  words?: Partial<SignInWords> | undefined
  // Return nothing when it worked, or the problem to show.
  onSignIn: (typed: {
    email: string
    password: string
  }) => ScreenAnswer | Promise<ScreenAnswer>
  onForgotPassword?: ((email: string) => void) | undefined
  // Tells the page while the form sends, so other buttons can wait too.
  onSendingChange?: ((isSending: boolean) => void) | undefined
  style?: StyleProp<ViewStyle>
}

export function useSignInForm({
  defaultEmail = '',
  words: passedWords,
  onSignIn,
  onForgotPassword,
  onSendingChange,
}: SignInFormProps) {
  const words = useSignInWords(passedWords)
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

  let eyeLabel = words.showPassword
  let eyeIcon: 'eye' | 'eye-off' = 'eye'

  if (isPasswordShown) {
    eyeLabel = words.hidePassword
    eyeIcon = 'eye-off'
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
    onSendingChange?.(true)

    try {
      const foundProblem = await onSignIn({ email, password })

      if (foundProblem?.field == 'password') {
        setWasPasswordWrong(true)
      }

      return foundProblem
    } finally {
      onSendingChange?.(false)
    }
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

  let forgot = null

  if (onForgotPassword != null) {
    forgot = {
      words: forgotWords,
      press() {
        onForgotPassword(email)
      },
    }
  }

  return {
    emailField: {
      autoCapitalize: 'none',
      autoComplete: 'username',
      autoCorrect: false,
      inputMode: 'email',
      label: words.email,
      placeholder: words.emailExample,
      problem: emailProblem,
      ref: emailField,
      returnKeyType: 'next',
      spellCheck: false,
      submitBehavior: 'submit',
      textContentType: 'username',
      value: typedEmail,
      onChangeText: typeEmail,
      onSubmitEditing: goToPassword,
    } as const,
    passwordField: {
      autoCapitalize: 'none',
      autoComplete: 'current-password',
      autoCorrect: false,
      label: words.password,
      problem: passwordProblem,
      ref: passwordField,
      returnKeyType: 'go',
      secureTextEntry: isPasswordShown == false,
      sendingProblem,
      spellCheck: false,
      submitBehavior: 'submit',
      textContentType: 'password',
      value: password,
      onChangeText: typePassword,
      onSubmitEditing: signIn,
    } as const,
    eye: {
      label: eyeLabel,
      icon: eyeIcon,
      press() {
        setIsPasswordShown(isPasswordShown == false)
      },
    },
    forgot,
    signInButton: {
      label: words.signIn,
      isWaiting: isSending,
      onPress: signIn,
    },
  }
}

interface PasswordEyeProps {
  label: string
  style: StyleProp<ViewStyle>
  children: ReactNode
  onPress: () => void
}

export function PasswordEye({
  label,
  style,
  children,
  onPress,
}: PasswordEyeProps) {
  // In a browser, a press would take the cursor out of the field.
  function keepCursor(event: { preventDefault: () => void }) {
    event.preventDefault()
  }

  return (
    <View onPointerDown={keepCursor}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        style={style}
        onPress={onPress}
      >
        {children}
      </Pressable>
    </View>
  )
}
