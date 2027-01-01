import type { PromptSuggestion } from 'touchmade/prompt-suggestions'

import type { AssistantReply } from './service'

type MissingReply = Exclude<AssistantReply['kind'], 'answer'>

export const words = {
  open: 'Ask the AI',
  title: 'AI assistant',
  close: 'Close the AI assistant',
  greeting:
    'Hi, I’m an AI, not a person. Tell me what you are building, and I show you the components for it. For prices and licenses I show you the right page.',
  suggestions: 'Questions to start with',
  field: 'Your question',
  placeholder: 'What are you building?',
  send: 'Ask',
  stop: 'Stop',
  isWriting: 'The AI assistant is looking',
  tooLong: 'Please ask in 500 letters or fewer',
  noteBefore:
    'AI makes mistakes. Your question goes to Anthropic, and we don’t save it.',
  privacy: 'Privacy',
  search: 'Search the components',
}

export const firstQuestions: PromptSuggestion[] = [
  { id: 'login', title: 'A login with Google and Apple', icon: 'lock' },
  { id: 'booking', title: 'Booking a time at a hairdresser', icon: 'calendar' },
  { id: 'clients', title: 'May I use it for clients?', icon: 'briefcase' },
]

// What the chat says, or nothing while it is still looking.
export function readReplyWords(reply?: AssistantReply | null) {
  if (reply == null) {
    return ''
  }

  if (reply.kind == 'answer') {
    return reply.words
  }

  return missingReplies[reply.kind]
}

const missingReplies: Record<MissingReply, string> = {
  withheld:
    'I found no answer that I can trust. The search knows every component.',
  'too-many':
    'You asked a lot in a short time. Wait a minute, or use the search.',
  resting: 'I can’t answer right now. The search still works.',
  offline: 'You are offline. Ask again when the connection is back.',
  stopped: 'Stopped. Ask me something else whenever you like.',
}
