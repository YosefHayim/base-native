// The workings of the backup codes: copying, saving, and the warning for
// somebody who is about to lose them. How they look is in backup-codes.tsx.
import { useState } from 'react'
import type { StyleProp, ViewStyle } from 'react-native'

import { type CopyForApp, canCopyText, copyText } from '../../device/copy-text'
import { useBackButton } from '../../hooks/use-back-button'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import type { ScreenInsets } from '../screen-insets'
import {
  type TwoFactorWords,
  useTwoFactorWords,
} from '../two-factor-screen/words'

export type SaveRecoveryCodes = (
  codes: readonly string[],
) => ScreenAnswer | Promise<ScreenAnswer>

export interface BackupCodesProps {
  codes: readonly string[]
  // A phone has no clipboard without a package, so the app copies. Without it
  // a phone shows no copy button. A browser copies by itself.
  onCopy?: CopyForApp | undefined
  onSave?: SaveRecoveryCodes | undefined
  // Continue was pressed, and the codes are kept or written down.
  onNext: () => void
  words?: Partial<TwoFactorWords> | undefined
  insets?: ScreenInsets | undefined
  style?: StyleProp<ViewStyle>
}

export function useBackupCodes({
  codes,
  onCopy,
  onSave,
  onNext,
  words: passedWords,
}: BackupCodesProps) {
  const words = useTwoFactorWords(passedWords)
  const [isCopied, setIsCopied] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [isWarned, setIsWarned] = useState(false)
  const { isSending, problem, setProblem, clearProblem, send } = useScreenSend(
    words.failed,
  )
  const isKept = isCopied || isSaved
  const needsWarning = isWarned && isKept == false
  let nextLabel = words.goOn
  let copyLabel = words.copyCodes
  let warning: string | null = null

  if (needsWarning) {
    nextLabel = words.wroteDown
    warning = words.notKept
  }

  if (isCopied) {
    copyLabel = words.copied
  }

  // The codes are only shown once, so going back must not lose them.
  useBackButton(isKept == false, function warnBeforeLeaving() {
    setIsWarned(true)
  })

  async function copyCodes() {
    const didCopy = await copyText(codes.join('\n'), onCopy)

    if (didCopy == false) {
      setProblem({ message: words.failed })
      return
    }

    clearProblem()
    setIsCopied(true)
  }

  function saveCodes() {
    send(async function giveToApp() {
      const foundProblem = await onSave?.(codes)

      if (foundProblem == null) {
        setIsSaved(true)
      }

      return foundProblem
    })
  }

  function goOn() {
    if (isKept || isWarned) {
      onNext()
      return
    }

    setIsWarned(true)
  }

  let copy = null

  if (canCopyText(onCopy)) {
    copy = { label: copyLabel, isDone: isCopied, press: copyCodes }
  }

  let save = null

  if (onSave != null) {
    save = {
      label: words.saveCodes,
      isDone: isSaved,
      isWaiting: isSending,
      press: saveCodes,
    }
  }

  return {
    words,
    warning,
    copy,
    save,
    problem: problem?.message,
    nextButton: { label: nextLabel, onPress: goOn },
  }
}
