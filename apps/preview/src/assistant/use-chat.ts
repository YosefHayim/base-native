import { useRef, useState } from 'react'

import { type Exchange, listEarlierQuestions } from './chat-memory'
import { assistant } from './service'

export type Chat = ReturnType<typeof useChat>

// The chat lives only in the open page. Nothing of it is stored.
export function useChat() {
  const [exchanges, setExchanges] = useState<readonly Exchange[]>([])
  const openQuestion = useRef<AbortController | null>(null)

  const isWaiting = exchanges.at(-1)?.reply === null

  async function ask(question: string) {
    const controller = new AbortController()
    const id = exchanges.length

    openQuestion.current = controller
    setExchanges([...exchanges, { id, question, reply: null }])

    const reply = await assistant.ask({
      question,
      earlierQuestions: listEarlierQuestions(exchanges),
      stopSignal: controller.signal,
    })

    setExchanges([...exchanges, { id, question, reply }])
  }

  function stop() {
    openQuestion.current?.abort()
  }

  return { exchanges, isWaiting, ask, stop }
}
