// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    lyrics: LyricsWords
  }
}

export interface LyricsWords {
  backToSong: string
  lyrics: string
  musicWithoutWords: string
}

export const englishLyricsWords = {
  backToSong: 'Back to the song',
  // Only heard, with a screen reader.
  lyrics: 'Lyrics',
  musicWithoutWords: 'Music without words',
}
