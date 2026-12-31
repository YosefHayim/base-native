// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    stepper: StepperWords
  }
}

export interface StepperWords {
  decrease: string
  increase: string
  amount: string
}

export const englishStepperWords = {
  // Only heard, with a screen reader.
  decrease: 'Decrease',
  increase: 'Increase',
  amount: 'Amount',
}
