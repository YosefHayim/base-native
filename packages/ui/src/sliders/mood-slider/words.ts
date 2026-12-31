interface MoodSliderWords {
  awful: string
  bad: string
  okay: string
  good: string
  great: string
}

export const englishWords = {
  awful: 'Awful',
  bad: 'Bad',
  okay: 'Okay',
  good: 'Good',
  great: 'Great',
}

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    moodSlider: MoodSliderWords
  }
}
