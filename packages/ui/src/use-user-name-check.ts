import { useEffect, useRef, useState } from 'react'

import { SHORTEST_USER_NAME } from './user-name'

export interface UserNameCheck {
  isFree: boolean
  // Free ones that come close. The screen offers them when this one is taken.
  ideas?: readonly string[]
}

interface UserNameQuestion {
  userName: string
  // The one this person already has, which is always fine.
  ownUserName: string
  onCheckUserName: ((userName: string) => Promise<UserNameCheck>) | undefined
}

interface UserNameAnswer {
  userName: string
  check: UserNameCheck
}

// Long enough to finish a word, so the app is not asked about every letter.
const PAUSE_MILLISECONDS = 400

const NO_IDEAS: readonly string[] = []

export function useUserNameCheck({
  userName,
  ownUserName,
  onCheckUserName,
}: UserNameQuestion) {
  const [answer, setAnswer] = useState<UserNameAnswer | null>(null)
  const [failedUserName, setFailedUserName] = useState<string | null>(null)
  const latestCheck = useRef(onCheckUserName)

  useEffect(function keepLatestCheck() {
    latestCheck.current = onCheckUserName
  })

  const needsCheck =
    onCheckUserName != null &&
    userName != ownUserName &&
    userName.length >= SHORTEST_USER_NAME

  useEffect(
    function askAfterAPause() {
      if (needsCheck == false) {
        return
      }

      let isStillTyped = true

      async function askApp() {
        try {
          const check = await latestCheck.current?.(userName)

          if (isStillTyped && check != null) {
            setAnswer({ userName, check })
          }
        } catch {
          // Without an answer the screen stays quiet, and saving will tell.
          if (isStillTyped) {
            setFailedUserName(userName)
          }
        }
      }

      const pause = setTimeout(askApp, PAUSE_MILLISECONDS)

      return function forgetQuestion() {
        isStillTyped = false
        clearTimeout(pause)
      }
    },
    [needsCheck, userName],
  )

  if (needsCheck == false || failedUserName == userName) {
    return { state: 'quiet' as const, ideas: NO_IDEAS }
  }

  if (answer?.userName != userName) {
    return { state: 'checking' as const, ideas: NO_IDEAS }
  }

  if (answer.check.isFree) {
    return { state: 'free' as const, ideas: NO_IDEAS }
  }

  return { state: 'taken' as const, ideas: answer.check.ideas ?? NO_IDEAS }
}
