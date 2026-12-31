// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    lessonPath: LessonPathWords
  }
}

export interface LessonPathWords {
  start: string
  doneStep: (stepName: string) => string
  nextStep: (stepName: string) => string
  lockedStep: (stepName: string) => string
}

export const englishWords = {
  start: 'Start',
  // Only heard, with a screen reader.
  doneStep(stepName: string) {
    return `${stepName}, done`
  },
  nextStep(stepName: string) {
    return `${stepName}, next`
  },
  lockedStep(stepName: string) {
    return `${stepName}, locked`
  },
}
