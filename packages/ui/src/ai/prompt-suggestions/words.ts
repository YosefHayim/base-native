// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    promptSuggestions: PromptSuggestionsWords
  }
}

export interface PromptSuggestionsWords {
  suggestionList: string
}

export const englishPromptSuggestionsWords = {
  // Only heard, with a screen reader.
  suggestionList: 'Suggestions',
}
