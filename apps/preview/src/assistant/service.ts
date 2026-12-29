import { BACKEND_ADDRESS } from '@/backend-address'

import type { EarlierQuestion } from './chat-memory'
import { isAssistantReady } from './settings'

export interface AssistantAnswer {
  kind: 'answer'
  words: string
  components: { name: string; installCommand: string }[]
  pages: { address: string; title: string }[]
}

export type AssistantReply =
  | AssistantAnswer
  // Our server didn't trust the answer.
  | { kind: 'withheld' }
  | { kind: 'too-many' }
  // The limit of the month is reached, or somebody doesn't answer.
  | { kind: 'resting' }
  | { kind: 'offline' }
  | { kind: 'stopped' }

interface AskedQuestion {
  question: string
  earlierQuestions: EarlierQuestion[]
  stopSignal: AbortSignal
}

const TOO_MANY_QUESTIONS = 429
// Our server gives up earlier.
const LONGEST_WAIT_MILLISECONDS = 25_000

export const assistant = {
  // Without a key on our server, or without our server, there is no assistant.
  async isOn(): Promise<boolean> {
    if (isAssistantReady == false) {
      return false
    }

    try {
      const response = await fetch(`${BACKEND_ADDRESS}/assistant`)

      if (response.ok == false) {
        return false
      }

      const { isOn } = await response.json()

      return isOn == true
    } catch {
      return false
    }
  },

  async ask({
    question,
    earlierQuestions,
    stopSignal,
  }: AskedQuestion): Promise<AssistantReply> {
    try {
      const response = await fetch(`${BACKEND_ADDRESS}/assistant/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, earlierQuestions }),
        signal: AbortSignal.any([
          stopSignal,
          AbortSignal.timeout(LONGEST_WAIT_MILLISECONDS),
        ]),
      })

      if (response.status == TOO_MANY_QUESTIONS) {
        return { kind: 'too-many' }
      }

      if (response.ok == false) {
        return { kind: 'resting' }
      }

      return await response.json()
    } catch {
      if (stopSignal.aborted) {
        return { kind: 'stopped' }
      }

      if (navigator.onLine == false) {
        return { kind: 'offline' }
      }

      return { kind: 'resting' }
    }
  },
}
