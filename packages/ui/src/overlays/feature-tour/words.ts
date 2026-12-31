import type { SharedWords } from '../../design/language'

export interface FeatureTourWords extends Pick<SharedWords, 'back' | 'done'> {
  next: string
  skip: string
  progress: (stepNumber: number, stepCount: number) => string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    featureTour: FeatureTourWords
  }
}

export const englishFeatureTourWords = {
  next: 'Next',
  skip: 'Skip',
  progress: function writeProgress(stepNumber: number, stepCount: number) {
    return `${stepNumber} of ${stepCount}`
  },
}
