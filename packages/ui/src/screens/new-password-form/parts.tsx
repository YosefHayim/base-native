// The workings of the new password form: what is typed, the checks, the saving
// and the cursor. How it looks is in new-password-form.tsx.
import { type ReactNode, useEffect, useRef, useState } from 'react'
import {
  AccessibilityInfo,
  Platform,
  type StyleProp,
  type TextInputInstance,
  type ViewStyle,
} from 'react-native'

import type { PasswordRule } from '../../fields/password-field/strength'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import {
  type NewPasswordWords,
  useNewPasswordWords,
} from '../new-password-screen/words'
import {
  describeLengthRule,
  isEveryRuleMet,
} from '../screen-new-password-field'

export interface NewPasswordFormProps {
  // Return nothing when it is saved, or the problem to show. With the field
  // password it stands under the password, without a field above the button.
  onSave: (typed: { password: string }) => ScreenAnswer | Promise<ScreenAnswer>
  // Called once the password is saved.
  onSaved?: (() => void) | undefined
  rules?: readonly PasswordRule[] | undefined
  words?: Partial<NewPasswordWords> | undefined
  // Off when the form stands inside another page.
  autoFocus?: boolean | undefined
  // For a page that keeps the button somewhere else, such as above the keyboard.
  placeParts?:
    | ((parts: { field: ReactNode; saveButton: ReactNode }) => ReactNode)
    | undefined
  style?: StyleProp<ViewStyle>
}

export function useNewPasswordForm({
  onSave,
  onSaved,
  rules,
  words: passedWords,
  autoFocus = true,
}: NewPasswordFormProps) {
  const words = useNewPasswordWords(passedWords)
  const passwordField = useRef<TextInputInstance>(null)
  const [password, setPassword] = useState('')

  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const passwordRules = rules ?? describeLengthRule(words.lengthRule)

  let passwordProblem: string | null = null
  let formProblem: string | null = null

  if (problem?.field == 'password') {
    passwordProblem = problem.message
  } else if (problem != null) {
    formProblem = problem.message
  }

  useEffect(
    function showWhereTheProblemIs() {
      if (problem == null) {
        return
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

  function typePassword(nextPassword: string) {
    setPassword(nextPassword)
    clearProblem()
  }

  async function askAppToSave() {
    const foundProblem = await onSave({ password })

    if (foundProblem == null) {
      onSaved?.()
    }

    return foundProblem
  }

  function savePassword() {
    if (password == '') {
      setProblem({ field: 'password', message: words.passwordMissing })
      return
    }

    if (isEveryRuleMet(password, passwordRules) == false) {
      setProblem({ field: 'password', message: words.passwordWeak })
      return
    }

    send(askAppToSave)
  }

  return {
    passwordField: {
      autoFocus,
      label: words.password,
      password,
      problem: passwordProblem,
      ref: passwordField,
      rules: passwordRules,
      words: passedWords,
      onChangePassword: typePassword,
      onSubmit: savePassword,
    },
    problem: formProblem,
    saveButton: {
      label: words.save,
      isWaiting: isSending,
      onPress: savePassword,
    },
  }
}
