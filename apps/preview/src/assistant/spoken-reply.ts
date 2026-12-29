import { findKnownComponent } from './known-component'
import type { AssistantReply } from './service'
import { readReplyWords } from './words'

// For a screen reader: the answer, and the names of what is shown below it.
export function writeSpokenReply(reply?: AssistantReply | null) {
  const spokenWords = readReplyWords(reply)

  if (reply?.kind != 'answer') {
    return spokenWords
  }

  const shownNames: string[] = []

  for (const { name } of reply.components) {
    const component = findKnownComponent(name)

    if (component != null) {
      shownNames.push(component.name)
    }
  }

  for (const { title } of reply.pages) {
    shownNames.push(title)
  }

  if (shownNames.length == 0) {
    return spokenWords
  }

  return `${spokenWords} Shown below: ${shownNames.join(', ')}`
}
