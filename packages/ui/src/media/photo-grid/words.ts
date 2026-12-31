import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    photoGrid: PhotoGridWords
  }
}

export interface PhotoGridWords extends Pick<SharedWords, 'done'> {
  choose: string
  chosenCount: (count: number) => string
  noPhotos: string
  chooseDay: (day: string) => string
  largerPhotos: string
  smallerPhotos: string
}

export const englishPhotoGridWords = {
  choose: 'Choose',
  chosenCount: function writeChosenCount(count: number) {
    if (count == 0) {
      return 'Choose photos'
    }

    return `${count} chosen`
  },
  noPhotos: 'No photos yet',
  // Only heard, with a screen reader.
  chooseDay: function writeChooseDay(day: string) {
    return `Choose all of ${day}`
  },
  largerPhotos: 'Larger photos',
  smallerPhotos: 'Smaller photos',
}
