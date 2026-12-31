// The workings of "hold to delete": the sending, and the hold that starts again
// after a problem. How it looks is in hold-to-delete.tsx.
import type { Animated, StyleProp, ViewStyle } from 'react-native'

import { useAnimatedValue } from '../../hooks/use-animated-value'
import { type ScreenAnswer, useScreenSend } from '../../hooks/use-screen-send'
import {
  type DeleteAccountWords,
  useDeleteAccountWords,
} from '../delete-account-screen/words'

export interface HoldToDeleteProps {
  // Why the person leaves, when they said.
  reasonId?: string | null | undefined
  onDelete: (answer: {
    reasonId: string | null
  }) => ScreenAnswer | Promise<ScreenAnswer>
  // Called once the account is deleted.
  onDeleted?: (() => void) | undefined
  // Give one to follow the hold, from 0 to 1, as WhatYouLose does.
  progress?: Animated.Value | undefined
  words?: Partial<DeleteAccountWords> | undefined
  style?: StyleProp<ViewStyle>
}

export function useHoldToDelete({
  reasonId = null,
  onDelete,
  onDeleted,
  progress,
  words: passedWords,
}: HoldToDeleteProps) {
  const words = useDeleteAccountWords(passedWords)
  const ownProgress = useAnimatedValue(0)
  const holdProgress = progress ?? ownProgress
  const { isSending, problem, send } = useScreenSend(words.failed)

  function deleteAccount() {
    send(async function askApp() {
      try {
        const foundProblem = await onDelete({ reasonId })

        if (foundProblem == null) {
          onDeleted?.()
        } else {
          holdProgress.setValue(0)
        }

        return foundProblem
      } catch (error) {
        // Nothing was deleted, so the numbers come back.
        holdProgress.setValue(0)
        throw error
      }
    })
  }

  return {
    problem: problem?.message,
    holdButton: {
      isWaiting: isSending,
      progress: holdProgress,
      words,
      onHeld: deleteAccount,
    },
  }
}
