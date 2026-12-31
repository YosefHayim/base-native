// The workings of the sign up form: what is typed, the checks, the sending, the
// cursor and the repaired address. How it looks is in sign-up-form.tsx.
import { useEffect, useRef, useState } from 'react'
import {
  Keyboard,
  type StyleProp,
  type TextInputInstance,
  type ViewStyle,
} from 'react-native'

import {
  type ScreenAnswer,
  type ScreenProblem,
  useScreenSend,
} from '../../hooks/use-screen-send'
import { hasEmailShape } from '../email-address'
import { suggestEmail } from '../email-typo'
import {
  describeLengthRule,
  isEveryRuleMet,
} from '../screen-new-password-field'
import { type SignUpWords, useSignUpWords } from '../sign-up-screen/words'

interface NewAccount {
  name: string
  email: string
  password: string
}

export interface SignUpFormProps {
  // Return nothing when it worked, or the problem to show. Its field is
  // name, email or password.
  onSignUp: (newAccount: NewAccount) => ScreenAnswer | Promise<ScreenAnswer>
  words?: Partial<SignUpWords> | undefined
  onTerms?: (() => void) | undefined
  onPrivacy?: (() => void) | undefined
  // Tells the page while the form sends, so other buttons can wait too.
  onSendingChange?: ((isSending: boolean) => void) | undefined
  style?: StyleProp<ViewStyle>
}

export function useSignUpForm({
  onSignUp,
  words: passedWords,
  onSendingChange,
}: SignUpFormProps) {
  const words = useSignUpWords(passedWords)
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

  async function askAppToSignUp() {
    onSendingChange?.(true)

    try {
      return await onSignUp({ name, email, password })
    } finally {
      onSendingChange?.(false)
    }
  }

  function createAccount() {
    const firstProblem = findFirstProblem()

    if (firstProblem != null) {
      setProblem(firstProblem)
      return
    }

    // The keyboard would hide the waiting button and the answer.
    Keyboard.dismiss()
    send(askAppToSignUp)
  }

  let emailSuggestion = null

  if (meantEmail != null) {
    const suggestedEmail = meantEmail

    emailSuggestion = {
      words: words.didYouMean,
      email: suggestedEmail,
      take() {
        typeEmail(suggestedEmail)
      },
    }
  }

  return {
    nameField: {
      autoCapitalize: 'words',
      autoComplete: 'name',
      autoCorrect: false,
      label: words.name,
      problem: nameProblem,
      ref: nameField,
      returnKeyType: 'next',
      submitBehavior: 'submit',
      textContentType: 'name',
      value: typedName,
      onChangeText: typeName,
      onSubmitEditing() {
        emailField.current?.focus()
      },
    } as const,
    emailField: {
      autoCapitalize: 'none',
      autoComplete: 'email',
      autoCorrect: false,
      inputMode: 'email',
      label: words.email,
      placeholder: words.emailExample,
      problem: emailProblem,
      ref: emailField,
      returnKeyType: 'next',
      spellCheck: false,
      submitBehavior: 'submit',
      // The iPhone saves the new password together with this address.
      textContentType: 'username',
      value: typedEmail,
      onBlur() {
        setIsEmailLeft(true)
      },
      onChangeText: typeEmail,
      onSubmitEditing() {
        passwordField.current?.focus()
      },
    } as const,
    emailSuggestion,
    passwordField: {
      label: words.password,
      password,
      problem: passwordProblem,
      ref: passwordField,
      rules: passwordRules,
      sendingProblem,
      words: passedWords,
      onChangePassword: typePassword,
      onSubmit: createAccount,
    },
    createButton: {
      label: words.create,
      isWaiting: isSending,
      onPress: createAccount,
    },
  }
}
