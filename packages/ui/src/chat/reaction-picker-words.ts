import type { ReactionChoice } from './reaction-picker-row'

export const englishReactionWords = {
  // Only heard, with a screen reader.
  react: 'React',
  moreReactions: 'More reactions',
  yours: 'yours',
  yes: 'Yes',
  loveIt: 'Love it',
  funny: 'Funny',
  wow: 'Wow',
  sad: 'Sad',
  thankYou: 'Thank you',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../design/language' {
  interface WordsOfControls {
    reactionPicker: typeof englishReactionWords
  }
}

export function listUsualReactions(
  words: typeof englishReactionWords,
): ReactionChoice[] {
  return [
    { emoji: '👍', label: words.yes },
    { emoji: '❤️', label: words.loveIt },
    { emoji: '😂', label: words.funny },
    { emoji: '😮', label: words.wow },
    { emoji: '😢', label: words.sad },
    { emoji: '🙏', label: words.thankYou },
  ]
}
