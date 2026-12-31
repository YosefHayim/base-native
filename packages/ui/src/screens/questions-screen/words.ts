import type { SharedWords } from '../../design/language'
import { useWords } from '../../hooks/use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    questionsScreen: QuestionsWords
  }
}

export interface QuestionsWords extends Pick<SharedWords, 'back' | 'done'> {
  skip: string
  next: string
  less: string
  more: string
  // {now} and {all} become numbers. Only a screen reader says it.
  progress: string
  choiceMissing: string
  textMissing: string
  numberMissing: string
  // The last page, with the finished preview.
  ready: string
  readyLine: string
  start: string
  failed: string
}

export const englishQuestionsScreenWords = {
  skip: 'Skip',
  next: 'Continue',
  choiceMissing: 'Choose at least one',
  textMissing: 'Type an answer first',
  numberMissing: 'Type a number first',
  ready: 'Ready for you',
  readyLine: 'You can change all of this later',
  start: 'Get started',
  failed: "We couldn't save your answers. Check your connection and try again.",
  // Only heard, with a screen reader.
  less: 'One less',
  more: 'One more',
  progress: 'Question {now} of {all}',
}

// The words of the screen and of each of its areas.
export function useQuestionsWords(
  passedWords: Partial<QuestionsWords> | undefined,
) {
  return useWords('questionsScreen', englishQuestionsScreenWords, passedWords)
}
