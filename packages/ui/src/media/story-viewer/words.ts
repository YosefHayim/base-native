import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    storyViewer: StoryViewerWords
  }
}

export interface StoryViewerWords extends Pick<SharedWords, 'close'> {
  pause: string
  play: string
  previousSlide: string
  nextSlide: string
  slidePlace: (slideNumber: number, slideCount: number) => string
  newStory: string
  seenStory: string
}

export const englishStoryViewerWords = {
  // Only heard, with a screen reader.
  pause: 'Pause',
  play: 'Play',
  previousSlide: 'Back',
  nextSlide: 'Next',
  slidePlace(slideNumber: number, slideCount: number) {
    return `${slideNumber} of ${slideCount}`
  },
  newStory: 'New',
  seenStory: 'Seen',
}
