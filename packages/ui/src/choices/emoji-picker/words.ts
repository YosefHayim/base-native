// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    emojiPicker: EmojiPickerWords
  }
}

export interface EmojiPickerWords {
  searchEmoji: string
  noEmojiFound: string
  skinTone: string
  recent: string
  smileys: string
  people: string
  animals: string
  food: string
  activities: string
  travel: string
  objects: string
  symbols: string
  defaultTone: string
  lightTone: string
  mediumLightTone: string
  mediumTone: string
  mediumDarkTone: string
  darkTone: string
}

export const englishEmojiPickerWords = {
  searchEmoji: 'Search emoji',
  noEmojiFound: 'No emoji found',
  recent: 'Recently used',
  smileys: 'Smileys',
  people: 'People',
  animals: 'Animals and nature',
  food: 'Food and drink',
  activities: 'Activities',
  travel: 'Travel and places',
  objects: 'Objects',
  symbols: 'Symbols',
  // Only heard, with a screen reader.
  skinTone: 'Skin tone',
  defaultTone: 'Default',
  lightTone: 'Light',
  mediumLightTone: 'Medium light',
  mediumTone: 'Medium',
  mediumDarkTone: 'Medium dark',
  darkTone: 'Dark',
}
