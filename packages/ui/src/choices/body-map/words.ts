// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    bodyMap: BodyMapWords
  }
}

export interface BodyMapWords {
  mapName: string
  showBack: string
  showFront: string
  leftLetter: string
  rightLetter: string
  notMarked: string
  marked: string
  light: string
  medium: string
  strong: string
  // Takes an id of an area, such as left-upper-arm.
  areaName: (areaId: string) => string
}

export const englishBodyMapWords = {
  leftLetter: 'L',
  rightLetter: 'R',
  // Only heard, with a screen reader.
  mapName: 'Body map',
  showBack: 'Show the back',
  showFront: 'Show the front',
  notMarked: 'Not marked',
  marked: 'Marked',
  light: 'Light',
  medium: 'Medium',
  strong: 'Strong',
  areaName(areaId: string) {
    const spokenName = areaId.split('-').join(' ')
    const firstLetter = spokenName.slice(0, 1).toUpperCase()

    return `${firstLetter}${spokenName.slice(1)}`
  },
}
