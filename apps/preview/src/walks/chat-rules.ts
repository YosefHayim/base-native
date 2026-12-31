import { readMessageWords } from 'touchmade/parts/conversation-lines'

import type { SentFile } from './file-rules'
import type { ChatMessage } from './messages-data'

export interface SharedLink {
  // The message it stands in.
  messageId: string
  address: string
  // What people know it by, such as touchmade.dev.
  site: string
}

const LINK_STARTS = ['https://', 'http://']

// Every file of a conversation, the oldest first.
export function listSharedFiles(messages: readonly ChatMessage[]) {
  const files: SentFile[] = []

  for (const message of messages) {
    files.push(...(message.files ?? []))
  }

  return files
}

// Every link in a conversation, the newest first.
export function listSharedLinks(messages: readonly ChatMessage[]) {
  const links: SharedLink[] = []

  for (const { id, text } of messages) {
    for (const word of text.split(' ')) {
      const isLink = LINK_STARTS.some(function isStart(start) {
        return word.startsWith(start)
      })

      if (isLink && URL.canParse(word)) {
        const { hostname, href } = new URL(word)

        links.push({ messageId: id, address: href, site: hostname })
      }
    }
  }

  return links.reverse()
}

// The messages with these words in them, the newest first.
export function findMessages(messages: readonly ChatMessage[], search: string) {
  const wanted = search.trim().toLowerCase()

  if (wanted == '') {
    return []
  }

  return messages
    .filter(function hasWords(message) {
      return readMessageWords(message).toLowerCase().includes(wanted)
    })
    .map(function readId({ id }) {
      return id
    })
    .reverse()
}
