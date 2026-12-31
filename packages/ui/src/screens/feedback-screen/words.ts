import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    feedbackScreen: FeedbackWords
  }
}

export interface FeedbackWords extends Pick<SharedWords, 'close' | 'done'> {
  title: string
  line: string
  mood: string
  // From the worst to the best.
  moods: readonly string[]
  // The question follows the face.
  askUnhappy: string
  askSoSo: string
  askHappy: string
  messageExample: string
  sendToTeam: string
  reviewInStore: string
  answerMissing: string
  // Takes how many letters fit in.
  messageTooLong: (maxLength: number) => string
  failed: string
  sentTitle: string
  sentLine: string
}

export const englishFeedbackScreenWords = {
  title: 'How is it going?',
  line: 'Your answer goes straight to the people who make this app.',
  mood: 'How it is going',
  moods: ['Awful', 'Not good', 'Okay', 'Good', 'Great'],
  askUnhappy: 'What went wrong?',
  askSoSo: 'What would make it better?',
  askHappy: 'What do you like most?',
  messageExample: 'A few words are enough',
  sendToTeam: 'Send to the team',
  reviewInStore: 'Write a review in the store',
  answerMissing: 'Move the face or write a few words',
  messageTooLong: function writeTooLong(maxLength: number) {
    return `Make it shorter, up to ${maxLength} letters`
  },
  failed: 'It wasn’t sent. Check your connection and try again.',
  sentTitle: 'Thank you, we got it',
  sentLine: 'Someone on our team reads every message.',
}

// The words of the screen and of each of its areas.
export function useFeedbackWords(
  passedWords: Partial<FeedbackWords> | undefined,
) {
  return useWords('feedbackScreen', englishFeedbackScreenWords, passedWords)
}
