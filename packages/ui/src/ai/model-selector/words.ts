// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    modelSelector: ModelSelectorWords
  }
}

// Words in braces become the real name or number.
export interface ModelSelectorWords {
  model: string
  thinking: string
  quick: string
  balanced: string
  deep: string
  deepest: string
  answersAtOnce: string
  notAvailable: string
  takeInstead: string
  chosenModel: string
  speed: string
  cost: string
}

export const englishModelSelectorWords = {
  thinking: 'Thinking',
  quick: 'Quick',
  balanced: 'Balanced',
  deep: 'Deep',
  deepest: 'Deepest',
  answersAtOnce: '{model} always answers at once.',
  // About the chosen model, before the reason that the app gives.
  notAvailable: "{model} isn't available",
  takeInstead: 'Use {model}',
  // Only heard, with a screen reader.
  model: 'Model',
  chosenModel: 'Model: {model}',
  speed: 'speed {score} of 4',
  cost: 'cost {score} of 4',
}
