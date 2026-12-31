import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    conversationScreen: ConversationWords
  }
}

export interface ConversationWords
  extends Pick<SharedWords, 'back' | 'copy' | 'send' | 'tryAgain'> {
  call: string
  videoCall: string
  message: string
  attach: string
  removeFile: string
  you: string
  answer: string
  // Over the field while an answer is written.
  answerTo: (name: string) => string
  answerToSelf: string
  stopAnswer: string
  goToAnswered: string
  sending: string
  sent: string
  read: string
  notSent: string
  // Under a message that didn't go out.
  resend: string
  newMessages: (count: number) => string
  toNewest: string
  // On the button that goes down, with the newest message in it.
  newestSays: (name: string, text: string) => string
  typing: (names: readonly string[]) => string
  earlier: string
  // When the older messages didn't come. The button then says tryAgain.
  earlierFailed: string
  offline: string
  loadingMessages: string
  emptyTitle: (name: string) => string
  emptyLine: string
  failedTitle: string
  failedLine: string
  stillFailed: string
}

export const englishConversationWords = {
  // In the empty field.
  message: 'Message',
  // The reader, over a message that is answered.
  you: 'You',
  answer: 'Answer',
  answerTo(name: string) {
    return `Answer to ${name}`
  },
  answerToSelf: 'Answer to yourself',
  sending: 'Sending',
  // The message left, but nobody read it yet.
  sent: 'Sent',
  // Somebody read the message.
  read: 'Read',
  notSent: 'Not sent',
  resend: 'Try again',
  newMessages(count: number) {
    if (count == 1) {
      return '1 new message'
    }

    return `${count} new messages`
  },
  typing(names: readonly string[]) {
    const [firstName, secondName] = names

    if (names.length == 1) {
      return `${firstName} is typing`
    }

    if (names.length == 2) {
      return `${firstName} and ${secondName} are typing`
    }

    return `${names.length} people are typing`
  },
  earlier: 'Earlier messages',
  earlierFailed: "Earlier messages didn't load",
  offline: "You're offline. What you write goes out when you're back.",
  emptyTitle(name: string) {
    return `Say hello to ${name}`
  },
  emptyLine: 'Nobody wrote anything here yet.',
  failedTitle: "This conversation didn't load",
  failedLine: 'Nothing is lost. What you started to write is still here.',
  stillFailed: 'Still not working',
  // Only heard, with a screen reader.
  call: 'Call',
  videoCall: 'Video call',
  attach: 'Attach a file',
  removeFile: 'Remove',
  stopAnswer: 'Do not answer this',
  goToAnswered: 'Go to the message',
  toNewest: 'Go to the newest message',
  newestSays(name: string, text: string) {
    return `${name}: ${text}`
  },
  loadingMessages: 'Loading the conversation',
}

// The words of the screen and of each of its areas.
export function useConversationWords(
  passedWords: Partial<ConversationWords> | undefined,
) {
  return useWords('conversationScreen', englishConversationWords, passedWords)
}
