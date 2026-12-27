import { useMemo, useState } from 'react'

import {
  type ConversationMessage,
  listNewsIds,
  wereOnlyLoaded,
} from './conversation-lines'

// Tells what came in while the conversation was open from what was only loaded.
// Nobody wants to hear old messages read out as new ones.
export function useConversationNews(
  messages: readonly ConversationMessage[],
  isReadable: boolean,
): ReadonlySet<string> {
  const [firstIds, setFirstIds] = useState(function rememberFirstIds() {
    return messages.map(readId)
  })
  const [isWaiting, setIsWaiting] = useState(messages.length == 0)
  const [wasReadable, setWasReadable] = useState(isReadable)

  if (wasReadable != isReadable) {
    setWasReadable(isReadable)
  }

  if (isWaiting && messages.length > 0) {
    setIsWaiting(false)

    if (wereOnlyLoaded(messages, wasReadable)) {
      setFirstIds(messages.map(readId))
    }
  }

  return useMemo(
    function findNews() {
      return new Set(listNewsIds(messages, firstIds.at(-1)))
    },
    [messages, firstIds],
  )
}

function readId(message: ConversationMessage) {
  return message.id
}
