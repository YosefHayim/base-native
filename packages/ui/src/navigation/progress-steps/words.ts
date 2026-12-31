// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    progressSteps: ProgressStepsWords
  }
}

export interface ProgressStepsWords {
  // Before the name of the current step.
  currentStep: string
}

export const englishProgressStepsWords = {
  currentStep: 'Current step',
}
