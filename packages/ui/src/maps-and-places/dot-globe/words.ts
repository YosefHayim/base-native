import type { SharedWords } from '../../design/language'

// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    dotGlobe: DotGlobeWords
  }
}

export interface DotGlobeWords extends Pick<SharedWords, 'close'> {
  allPlaces: (count: number, shownCount: string) => string
  showMore: string
  globe: string
  pause: string
  play: string
}

export const englishDotGlobeWords = {
  // The button that opens the list of all places.
  allPlaces(count: number, shownCount: string) {
    if (count == 1) {
      return '1 place'
    }

    return `${shownCount} places`
  },
  showMore: 'Show more',
  // Only heard, with a screen reader.
  globe: 'Globe, turn it with the arrow keys',
  pause: 'Stop the globe',
  play: 'Turn the globe',
}
