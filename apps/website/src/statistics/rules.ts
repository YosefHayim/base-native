import type { PurposeId } from '@/consent/purposes'

// The only things that are ever counted besides an opened page.
const countedActions = [
  'command_copied',
  'page_copied_for_agent',
  'device_switched',
  'setting_changed',
  'search_found_nothing',
  'offer_opened',
] as const

export type CountedAction = (typeof countedActions)[number]

// Names that the website chose itself, such as { setting: 'size' }. Never what
// somebody typed.
export type ActionDetails = Record<string, string>

export type EventDetails = Record<string, unknown>

const PAGE_OPENED = '$pageview'
const PAGE_ADDRESS = '$current_url'

// PostHog adds many details by itself, such as the words of a search engine or
// the click numbers of ads. Only the details named here leave the browser.
const detailsOfEveryEvent = [
  '$session_id',
  '$window_id',
  '$pageview_id',
  '$lib',
  '$lib_version',
  '$process_person_profile',
  PAGE_ADDRESS,
  '$host',
  '$pathname',
  '$browser',
  '$browser_version',
  '$os',
  '$os_version',
  '$device',
  '$device_type',
  'command',
  'device',
  'setting',
]

const detailsOfVisits = [
  // Only the website, such as "github.com". Never the page on it.
  '$referring_domain',
  '$browser_language',
  '$screen_height',
  '$screen_width',
  '$viewport_height',
  '$viewport_width',
  '$timezone',
]

// Whoever makes a link can write anything into these words. "utm_term" is
// missing on purpose: it is made for the word somebody searched for.
const campaignNames = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
]

const LONGEST_CAMPAIGN_WORD = 40

// Enough for a year and a month. A phone number with its area has 7 or more.
const MOST_DIGITS_OF_CAMPAIGN_WORD = 6
const DIGITS = '0123456789'
const PLAIN_CHARACTERS =
  'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_.'

// PostHog keeps the internet address of a request only when an event brings none
// of its own. So every event brings an empty one, and no place is looked up.
const noInternetAddress = { $ip: '0.0.0.0', $geoip_disable: true }

export function findPurpose(eventName: string): PurposeId | null {
  if (eventName == PAGE_OPENED) {
    return 'visits'
  }

  const isCountedAction = countedActions.some(function hasName(action) {
    return action == eventName
  })

  if (isCountedAction) {
    return 'use'
  }

  return null
}

export function isEventAllowed(
  eventName: string,
  acceptedIds: readonly PurposeId[],
): boolean {
  const purpose = findPurpose(eventName)

  return purpose != null && acceptedIds.includes(purpose)
}

// The last look at everything that leaves the browser.
export function cleanDetails(
  details: EventDetails,
  acceptedIds: readonly PurposeId[],
): EventDetails {
  const allowsVisits = acceptedIds.includes('visits')
  const cleanedDetails: EventDetails = {}

  for (const [name, detail] of Object.entries(details)) {
    if (detailsOfEveryEvent.includes(name)) {
      cleanedDetails[name] = detail
    }

    if (allowsVisits && detailsOfVisits.includes(name)) {
      cleanedDetails[name] = detail
    }

    if (allowsVisits && campaignNames.includes(name) && isPlainWord(detail)) {
      cleanedDetails[name] = detail
    }
  }

  const pageAddress = cleanedDetails[PAGE_ADDRESS]

  if (typeof pageAddress == 'string') {
    cleanedDetails[PAGE_ADDRESS] = cleanAddress(pageAddress)
  }

  return { ...cleanedDetails, ...noInternetAddress }
}

// Such as "news-letter". An address, an email, a phone number or a sentence is
// no plain word. A name can still be one.
function isPlainWord(word: unknown): boolean {
  if (typeof word != 'string' || word == '') {
    return false
  }

  if (word.length > LONGEST_CAMPAIGN_WORD) {
    return false
  }

  const characters = Array.from(word)

  const digitsOfWord = characters.filter(function isDigit(character) {
    return DIGITS.includes(character)
  })

  if (digitsOfWord.length > MOST_DIGITS_OF_CAMPAIGN_WORD) {
    return false
  }

  return characters.every(function isPlain(character) {
    return PLAIN_CHARACTERS.includes(character)
  })
}

// Behind its question mark an address can carry what somebody typed. The words
// of a campaign link are sent on their own.
export function cleanAddress(address: string): string {
  const { origin, pathname } = new URL(address)

  return `${origin}${pathname}`
}
