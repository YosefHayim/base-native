// The app's list of words knows the words of the controls it uses, and no others.
declare module '../../design/language' {
  interface WordsOfControls {
    headerNavigation: HeaderNavigationWords
  }
}

export interface HeaderNavigationWords {
  menu: string
  closeMenu: string
  currentSection: string
}

export const englishHeaderNavigationWords = {
  menu: 'Menu',
  // Only heard, with a screen reader.
  closeMenu: 'Close menu',
  currentSection: 'Current section',
}
