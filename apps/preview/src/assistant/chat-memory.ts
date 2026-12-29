import type { AssistantReply } from './service'

export interface Exchange {
  id: number
  question: string
  // Nothing while the assistant is still working on it.
  reply: AssistantReply | null
}

export interface EarlierQuestion {
  question: string
  shownComponents: string[]
}

// Our server takes no more.
const MOST_EARLIER_QUESTIONS = 4

// What the next question may refer to, such as "and in red?". Only questions
// that got an answer.
export function listEarlierQuestions(
  exchanges: readonly Exchange[],
): EarlierQuestion[] {
  const earlierQuestions: EarlierQuestion[] = []

  for (const { question, reply } of exchanges) {
    if (reply?.kind == 'answer') {
      const shownComponents = reply.components.map(function readName({ name }) {
        return name
      })

      earlierQuestions.push({ question, shownComponents })
    }
  }

  return earlierQuestions.slice(-MOST_EARLIER_QUESTIONS)
}
