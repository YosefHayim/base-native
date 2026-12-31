// The workings of the email code form: what is typed, the check, the new code
// and the cursor. How it looks is in email-code-form.tsx.
import { type ReactNode, useRef, useState } from 'react'
import type { StyleProp, TextInputInstance, ViewStyle } from 'react-native'

import { useVibration } from '../../design/touchmade'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import { keepCodeDigits } from '../email-code-digits'
import {
  type EmailCodeWords,
  useEmailCodeWords,
} from '../email-code-screen/words'
import { useResendWait } from '../use-resend-wait'

export interface EmailCodeFormProps {
  codeLength?: number | undefined
  onCheck: (code: string) => ScreenAnswer | Promise<ScreenAnswer>
  onResend: () => ScreenAnswer | Promise<ScreenAnswer>
  resendSeconds?: number | undefined
  onChangeEmail?: (() => void) | undefined
  words?: Partial<EmailCodeWords> | undefined
  // Off when the form stands inside another page.
  autoFocus?: boolean | undefined
  // For a page that keeps the button somewhere else, such as above the keyboard.
  placeParts?:
    | ((parts: { fields: ReactNode; checkButton: ReactNode }) => ReactNode)
    | undefined
  style?: StyleProp<ViewStyle>
}

export function useEmailCodeForm({
  codeLength = 6,
  onCheck,
  onResend,
  resendSeconds = 30,
  onChangeEmail,
  words: passedWords,
  autoFocus = true,
}: EmailCodeFormProps) {
  const vibrate = useVibration()
  const words = useEmailCodeWords(passedWords)
  const [code, setCode] = useState('')
  const [wrongCount, setWrongCount] = useState(0)
  const [isRight, setIsRight] = useState(false)
  const [isSentAgain, setIsSentAgain] = useState(false)
  const codeField = useRef<TextInputInstance>(null)
  const resendWait = useResendWait(resendSeconds)
  const checking = useScreenSend(words.failed)
  const resending = useScreenSend(words.failed)
  const problem = checking.problem ?? resending.problem

  function typeCode(typed: string) {
    if (checking.isSending || isRight) {
      return
    }

    const typedCode = keepCodeDigits(typed, codeLength)

    setCode(typedCode)
    setIsSentAgain(false)
    checking.clearProblem()
    resending.clearProblem()

    if (typedCode.length == codeLength && typedCode != code) {
      checkCode(typedCode)
    }
  }

  async function checkCode(completeCode: string) {
    await checking.send(async function askApp() {
      const foundProblem = await onCheck(completeCode)

      if (foundProblem == null) {
        vibrate('success')
        setIsRight(true)
      } else {
        vibrate('warning')
        setCode('')
        setWrongCount(function addOne(countBefore) {
          return countBefore + 1
        })
      }

      return foundProblem
    })
  }

  function pressCheck() {
    codeField.current?.focus()

    if (code.length < codeLength) {
      checking.setProblem({ message: words.codeIncomplete })
      return
    }

    checkCode(code)
  }

  async function sendNewCode() {
    checking.clearProblem()
    codeField.current?.focus()

    await resending.send(async function askForNewCode() {
      const foundProblem = await onResend()

      if (foundProblem == null) {
        // The old code stopped working, so it leaves the screen.
        setCode('')
        setIsSentAgain(true)
        resendWait.startAgain()
      }

      return foundProblem
    })
  }

  let rightWords: string | null = null
  let sentWords: string | null = null

  if (isRight) {
    rightWords = words.right
  }

  if (isSentAgain && problem == null && isRight == false) {
    sentWords = words.sentAgain
  }

  let sendAgain = null

  if (isRight == false) {
    sendAgain = {
      isSending: resending.isSending,
      secondsLeft: resendWait.secondsLeft,
      words,
      onOtherEmail: onChangeEmail,
      onSendAgain: sendNewCode,
    }
  }

  return {
    codeField: {
      autoFocus,
      code,
      codeLength,
      isClosed: checking.isSending || isRight,
      isWrong: checking.problem != null,
      label: words.code,
      ref: codeField,
      wrongCount,
      onType: typeCode,
    },
    problem: problem?.message,
    rightWords,
    sentWords,
    sendAgain,
    checkButton: {
      disabled: isRight,
      isWaiting: checking.isSending,
      label: words.check,
      onPress: pressCheck,
    },
  }
}
