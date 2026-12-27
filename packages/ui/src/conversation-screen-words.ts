export interface ConversationWords {
  back: string
  call: string
  videoCall: string
  message: string
  send: string
  attach: string
  removeFile: string
  you: string
  answer: string
  // Over the field while an answer is written.
  answerTo: (name: string) => string
  answerToSelf: string
  stopAnswer: string
  copy: string
  goToAnswered: string
  sending: string
  sent: string
  read: string
  notSent: string
  resend: string
  newMessages: (count: number) => string
  toNewest: string
  // On the button that goes down, with the newest message in it.
  newestSays: (name: string, text: string) => string
  typing: (names: readonly string[]) => string
  earlier: string
  // When the older messages didn't come. The button then says retry.
  earlierFailed: string
  offline: string
  loading: string
  emptyTitle: (name: string) => string
  emptyLine: string
  failedTitle: string
  failedLine: string
  retry: string
  stillFailed: string
}

export const englishConversationWords: ConversationWords = {
  back: 'Back',
  call: 'Call',
  videoCall: 'Video call',
  message: 'Message',
  send: 'Send',
  attach: 'Attach a file',
  removeFile: 'Remove',
  you: 'You',
  answer: 'Answer',
  answerTo: function writeAnswerTo(name) {
    return `Answer to ${name}`
  },
  answerToSelf: 'Answer to yourself',
  stopAnswer: 'Do not answer this',
  copy: 'Copy',
  goToAnswered: 'Go to the message',
  sending: 'Sending',
  sent: 'Sent',
  read: 'Read',
  notSent: 'Not sent',
  resend: 'Try again',
  newMessages: function writeNewMessages(count) {
    if (count == 1) {
      return '1 new message'
    }

    return `${count} new messages`
  },
  toNewest: 'Go to the newest message',
  newestSays: function writeNewestSays(name, text) {
    return `${name}: ${text}`
  },
  typing: writeTyping,
  earlier: 'Earlier messages',
  earlierFailed: "Earlier messages didn't load",
  offline: "You're offline. What you write goes out when you're back.",
  loading: 'Loading the conversation',
  emptyTitle: function writeEmptyTitle(name) {
    return `Say hello to ${name}`
  },
  emptyLine: 'Nobody wrote anything here yet.',
  failedTitle: "This conversation didn't load",
  failedLine: 'Nothing is lost. What you started to write is still here.',
  retry: 'Try again',
  stillFailed: 'Still not working',
}

function writeTyping(names: readonly string[]) {
  const [firstName, secondName] = names

  if (names.length == 1) {
    return `${firstName} is typing`
  }

  if (names.length == 2) {
    return `${firstName} and ${secondName} are typing`
  }

  return `${names.length} people are typing`
}
