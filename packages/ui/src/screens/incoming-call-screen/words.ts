import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The words of the screen and of each of its areas.
export function useIncomingCallWords(
  passedWords: Partial<IncomingCallWords> | undefined,
) {
  return useWords(
    'incomingCallScreen',
    englishIncomingCallScreenWords,
    passedWords,
  )
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    incomingCallScreen: IncomingCallWords
  }
}

export interface IncomingCallWords extends Pick<SharedWords, 'send' | 'close'> {
  voiceCall: string
  videoCall: string
  accept: string
  decline: string
  withoutVideo: string
  answerWithMessage: string
  silence: string
  // Under the name once the phone is quiet.
  silenced: (name: string) => string
  replyTitle: (name: string) => string
  replies: readonly string[]
  ownReply: string
  backToCall: string
  replySent: (name: string) => string
  connecting: string
  missed: string
  callBack: string
  failed: string
}

export const englishIncomingCallScreenWords = {
  voiceCall: 'Incoming call',
  videoCall: 'Incoming video call',
  accept: 'Accept',
  decline: 'Decline',
  withoutVideo: 'Without video',
  answerWithMessage: 'Message',
  silence: 'Silence',
  silenced: function writeSilenced(name: string) {
    return `Quiet now. For ${name} it still rings.`
  },
  replyTitle: function writeReplyTitle(name: string) {
    return `Decline and write to ${name}`
  },
  replies: [
    "Can't talk right now",
    "I'll call you in 10 minutes",
    'Is it urgent?',
  ],
  ownReply: 'Your own words',
  backToCall: 'Back to the call',
  replySent: function writeReplySent(name: string) {
    return `Sent to ${name}`
  },
  connecting: 'Connecting',
  missed: 'Missed call',
  callBack: 'Call back',
  failed: "The call didn't connect. Try once more.",
}
