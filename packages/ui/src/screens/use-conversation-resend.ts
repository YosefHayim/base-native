import { useEffect, useRef } from 'react'

import type { ConversationMessage } from './conversation-lines'

type Resend = (messageId: string) => void

const ASK_AGAIN_MILLISECONDS = 2000

// A message goes out once, however fast somebody presses. It can be sent again
// when it failed again, or when the app did nothing for a while.
export function useConversationResend(
  messages: readonly ConversationMessage[],
  onResend: Resend | undefined,
): Resend | undefined {
  const waits = useRef(new Map<string, ReturnType<typeof setTimeout>>())

  useEffect(
    function followStatus() {
      for (const message of messages) {
        if (message.status != 'failed') {
          clearTimeout(waits.current.get(message.id))
          waits.current.delete(message.id)
        }
      }
    },
    [messages],
  )

  useEffect(function forgetWaitsAtTheEnd() {
    const startedWaits = waits.current

    return function forgetWaits() {
      for (const wait of startedWaits.values()) {
        clearTimeout(wait)
      }
    }
  }, [])

  if (onResend == null) {
    return undefined
  }

  return function resendOnce(messageId) {
    if (waits.current.has(messageId)) {
      return
    }

    const wait = setTimeout(function askAgain() {
      waits.current.delete(messageId)
    }, ASK_AGAIN_MILLISECONDS)

    waits.current.set(messageId, wait)
    onResend(messageId)
  }
}
