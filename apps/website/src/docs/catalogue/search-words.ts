import type { CatalogueHref } from './component-groups'

// Search results cut off a longer description.
const LONGEST_DESCRIPTION = 160

const CLOSING_SENTENCE = 'Copy it into your React Native or Expo app.'

interface NamedPage {
  // Without the address of the site, such as "/components/button".
  href: string
  label: string
}

interface SearchedNames {
  // The name in the title of a search result. A title cuts off what is longer
  // than 27 letters.
  inTitle: string
  // What people type as well.
  others?: readonly string[]
}

// People look for these components under another name than ours. The titles, the
// search of the site and the filter of the list all read it here.
const searchedNames: Readonly<Record<string, SearchedNames>> = {
  '/components/add-to-calendar': {
    inTitle: 'Add to calendar button',
    others: ['ICS file', 'Save the date'],
  },
  '/components/account-switcher': {
    inTitle: 'Account switcher',
    others: ['Team switcher', 'Workspace switcher'],
  },
  '/components/body-map': { inTitle: 'Body map, body highlighter' },
  '/components/command': { inTitle: 'Command palette' },
  '/components/confirm-slider': {
    inTitle: 'Slide to confirm button',
    others: ['Swipe button'],
  },
  '/components/dial': { inTitle: 'Dial, circular slider' },
  '/components/direction': { inTitle: 'Right-to-left layout' },
  '/components/dot': { inTitle: 'Status dot' },
  '/components/download-list': {
    inTitle: 'Download list and progress',
    others: ['Download manager', 'Offline files'],
  },
  '/components/empty': { inTitle: 'Empty state' },
  '/components/entrance': { inTitle: 'Entrance animations' },
  '/components/feature-tour': { inTitle: 'Feature tour, app tour' },
  '/components/flag': { inTitle: 'Country flags' },
  '/components/icon': { inTitle: 'Icons' },
  '/components/image-comparison': {
    inTitle: 'Before and after slider',
    others: ['Before after slider'],
  },
  '/components/input-otp': { inTitle: 'OTP input' },
  '/components/kbd': { inTitle: 'Keyboard key' },
  '/components/match-score': {
    inTitle: 'Match score, scoreboard',
    others: ['Live score', 'Scoreboard'],
  },
  '/components/number-ticker': {
    inTitle: 'Animated number counter',
    others: ['Animated counter'],
  },
  '/components/pay-in-parts': {
    inTitle: 'Installment payment plan',
    others: ['Buy now pay later', 'Payment schedule'],
  },
  '/components/phone-field': { inTitle: 'Phone number input' },
  '/components/price-range': { inTitle: 'Price range slider' },
  '/components/rate-app': {
    inTitle: 'Rate app, app review prompt',
    others: ['In-app review', 'Rate us'],
  },
  '/components/reorder-list': {
    inTitle: 'Drag and drop reorder list',
    others: ['Drag and drop list'],
  },
  '/components/repeat-picker': {
    inTitle: 'Repeat or recurrence picker',
    others: ['Recurring event picker', 'RRULE picker'],
  },
  '/components/size-guide': {
    inTitle: 'Size guide, size chart',
    others: ['Size chart', 'Size finder'],
  },
  '/components/return-items': {
    inTitle: 'Return and refund form',
    others: ['Order return', 'Refund request'],
  },
  '/components/sheet': { inTitle: 'Sheet and bottom sheet' },
  '/components/sign-in-screen': {
    inTitle: 'Sign-in and login screen',
    others: ['Login screen template'],
  },
  '/components/signed-in-devices': {
    inTitle: 'Signed-in devices',
    others: ['Active sessions', 'Session manager'],
  },
  '/components/sort-deck': {
    inTitle: 'Tinder-style swipe cards',
    others: ['Tinder swipe cards'],
  },
  '/components/sortable-grid': {
    inTitle: 'Draggable, sortable grid',
    others: ['Drag and drop grid', 'Draggable grid'],
  },
  '/components/streak-map': {
    inTitle: 'Streak contribution graph',
    others: ['Calendar heatmap'],
  },
  '/components/tape-measure': { inTitle: 'Tape measure, ruler picker' },
  '/components/weekly-hours': { inTitle: 'Weekly opening hours' },
  '/components/welcome-screen': { inTitle: 'Welcome, onboarding screen' },
} satisfies Partial<Record<CatalogueHref, SearchedNames>>

export function writeSearchTitle(controlName: string, path: string) {
  const searchedName = searchedNames[path]?.inTitle ?? controlName

  return `${searchedName} for React Native and Expo`
}

// A page is found under our name and under every name that people type.
export function isNamed(page: NamedPage, searchedText: string) {
  const names = [page.label]
  const searchedNamesOfPage = searchedNames[page.href]

  if (searchedNamesOfPage != null) {
    const { inTitle, others = [] } = searchedNamesOfPage

    names.push(inTitle, ...others)
  }

  return names.some(function holdsText(name) {
    return name.toLowerCase().includes(searchedText)
  })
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
