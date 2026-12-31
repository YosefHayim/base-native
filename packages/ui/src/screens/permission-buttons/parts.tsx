import { useEffect } from 'react'
import { AccessibilityInfo, Platform } from 'react-native'

import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'

interface AskPhoneOptions {
  failedWords: string
  onAllow: () => ScreenAnswer | Promise<ScreenAnswer>
}

// Asks the phone, waits for the answer, and says what went wrong.
export function useAskPhone({ failedWords, onAllow }: AskPhoneOptions) {
  const { isSending, problem, send } = useScreenSend(failedWords)

  useEffect(
    function speakTheProblem() {
      // The other systems read a changed message by themselves.
      if (problem != null && Platform.OS == 'ios') {
        AccessibilityInfo.announceForAccessibility(problem.message)
      }
    },
    [problem],
  )

  function askThePhone() {
    send(onAllow)
  }

  return { isSending, problem, askThePhone }
}
