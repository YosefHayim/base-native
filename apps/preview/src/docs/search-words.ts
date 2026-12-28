import type { CatalogueHref } from './catalogue'

// Search results cut off a longer description.
const LONGEST_DESCRIPTION = 160

const CLOSING_SENTENCE = 'Copy it into your React Native or Expo app.'

// People look for these components under another name than ours.
const searchedNames: Readonly<Record<string, string>> = {
  '/components/command': 'Command palette',
  '/components/direction': 'Right-to-left layout',
  '/components/dot': 'Status dot',
  '/components/empty': 'Empty state',
  '/components/entrance': 'Entrance animations',
  '/components/flag': 'Country flags',
  '/components/icon': 'Icons',
  '/components/input-otp': 'OTP input',
  '/components/kbd': 'Keyboard key',
  '/components/sheet': 'Sheet and bottom sheet',
} satisfies Partial<Record<CatalogueHref, string>>

export function writeSearchTitle(controlName: string, path: string) {
  const searchedName = searchedNames[path] ?? controlName

  return `${searchedName} for React Native and Expo`
}

function putBackFullStop(sentence: string) {
  if (sentence.endsWith('.')) {
    return sentence
  }

  return `${sentence}.`
}

// As many whole sentences as a search result shows.
export function writeSearchDescription(description: string) {
  const sentences = description.split('. ').map(putBackFullStop)
  let shownWords = ''

  for (const sentence of sentences) {
    const longerWords = `${shownWords} ${sentence}`.trim()

    if (longerWords.length > LONGEST_DESCRIPTION) {
      break
    }

    shownWords = longerWords
  }

  const closedWords = `${shownWords} ${CLOSING_SENTENCE}`

  if (closedWords.length > LONGEST_DESCRIPTION) {
    return shownWords
  }

  return closedWords
}
