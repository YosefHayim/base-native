import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    replyActions: ReplyActionsWords
  }
}

export interface ReplyActionsWords
  extends Pick<SharedWords, 'copy' | 'copied' | 'tryAgain' | 'close'> {
  whatWasWrong: string
  thanks: string
  notCorrect: string
  notWhatIAsked: string
  tooLong: string
  somethingElse: string
  aboutThisAnswer: string
  share: string
  goodAnswer: string
  badAnswer: string
}

export const englishReplyActionsWords = {
  whatWasWrong: 'What was wrong with it?',
  thanks: 'Thank you. That helps.',
  notCorrect: 'Not correct',
  notWhatIAsked: 'Not what I asked',
  tooLong: 'Too long',
  somethingElse: 'Something else',
  // Only heard, with a screen reader.
  aboutThisAnswer: 'About this answer',
  share: 'Share',
  goodAnswer: 'Good answer',
  badAnswer: 'Bad answer',
}
