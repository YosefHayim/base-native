export interface PlanComparisonWords {
  onlyDifferences: string
  included: string
  notIncluded: string
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    planComparison: PlanComparisonWords
  }
}

export const englishPlanComparisonWords = {
  onlyDifferences: 'Only differences',
  // Only heard, with a screen reader.
  included: 'Included',
  notIncluded: 'Not included',
}
