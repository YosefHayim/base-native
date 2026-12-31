// The workings of the forgot password form: what is typed, the checks, the
// sending and the repaired address. How it looks is in forgot-password-form.tsx.
import { type ReactNode, useRef, useState } from 'react'
import type { StyleProp, TextInputInstance, ViewStyle } from 'react-native'

import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import { suggestEmail } from '../email-typo'
import {
  type ForgotPasswordWords,
  useForgotPasswordWords,
} from '../forgot-password-screen/words'

export interface ForgotPasswordFormProps {
  defaultEmail?: string | undefined
  onSend: (request: { email: string }) => ScreenAnswer | Promise<ScreenAnswer>
  // Called once the link is on its way, with the email as it was typed.
  onSent?: ((typedEmail: string) => void) | undefined
  words?: Partial<ForgotPasswordWords> | undefined
  // Off when the form stands inside another page.
  autoFocus?: boolean | undefined
  // For a page that keeps the button somewhere else, such as above the keyboard.
  placeParts?:
    | ((parts: { field: ReactNode; sendButton: ReactNode }) => ReactNode)
    | undefined
  style?: StyleProp<ViewStyle>
}

export function useForgotPasswordForm({
  defaultEmail = '',
  onSend,
  onSent,
  words: passedWords,
  autoFocus = true,
}: ForgotPasswordFormProps) {
  const words = useForgotPasswordWords(passedWords)
  const [email, setEmail] = useState(defaultEmail)
  const emailField = useRef<TextInputInstance>(null)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )

  const trimmedEmail = email.trim()
  const suggestedEmail = suggestEmail(email)

  function changeEmail(typedEmail: string) {
    setEmail(typedEmail)
    clearProblem()
  }

  function showEmailProblem(message: string) {
    setProblem({ message })
    emailField.current?.focus()
  }

  async function sendLink() {
    if (trimmedEmail == '') {
      showEmailProblem(words.emailMissing)
      return
    }

    if (looksLikeEmail(trimmedEmail) == false) {
      showEmailProblem(words.emailIncomplete)
      return
    }

    await send(async function askForLink() {
      const foundProblem = await onSend({ email: trimmedEmail })

      if (foundProblem == null) {
        onSent?.(email)
      }

      return foundProblem
    })
  }

  let suggestion = null

  if (suggestedEmail != null) {
    suggestion = {
      words: words.didYouMean,
      email: suggestedEmail,
      take() {
        changeEmail(suggestedEmail)
      },
    }
  }

  return {
    emailField: {
      autoCapitalize: 'none',
      autoComplete: 'email',
      autoCorrect: false,
      autoFocus,
      inputMode: 'email',
      label: words.email,
      placeholder: words.emailPlaceholder,
      problem: problem?.message,
      readOnly: isSending,
      ref: emailField,
      returnKeyType: 'send',
      submitBehavior: 'submit',
      textContentType: 'username',
      value: email,
      onChangeText: changeEmail,
      onSubmitEditing: sendLink,
    } as const,
    suggestion,
    sendButton: {
      label: words.sendLink,
      isWaiting: isSending,
      onPress: sendLink,
    },
  }
}

// Only a quick look. Whether the address is real shows when the email arrives.
function looksLikeEmail(email: string) {
  const [name, domain] = email.split('@')

  if (name == null || name == '' || domain == null) {
    return false
  }

  return (
    domain.includes('.') &&
    domain.startsWith('.') == false &&
    domain.endsWith('.') == false &&
    email.includes(' ') == false
  )
}
