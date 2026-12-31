import type { MobileAppStore } from '../../buttons/mobile-app-store-registry'
import { MILLISECONDS_IN_DAY } from '../../dates-and-times/time-units'

// What your app remembers about asking. Plain text and numbers, so it can go
// into any storage as JSON.
export interface RatingHistory {
  firstOpenedAt: string
  // Finished tasks since the last time the store was asked.
  goodMoments: number
  lastAskedAt: string | null
  lastAskedVersion: string | null
  // Set once somebody opened your page in the store on their own.
  openedStoreAt: string | null
}

export interface RatingRules {
  daysBeforeFirstAsk: number
  goodMomentsBeforeAsk: number
  daysBetweenAsks: number
}

// Apple shows its window three times in 365 days at most, so three asks are
// spread over a year. Four finished tasks is the number in Apple's own sample:
// https://developer.apple.com/documentation/storekit/requesting-app-store-reviews
export const usualRatingRules: RatingRules = {
  daysBeforeFirstAsk: 3,
  goodMomentsBeforeAsk: 4,
  daysBetweenAsks: 122,
}

export type RatingAnswer =
  | 'ask'
  | 'new-to-the-app'
  | 'few-good-moments'
  | 'asked-lately'
  | 'asked-in-this-version'
  | 'went-to-the-store'

interface RatingMoment {
  history: RatingHistory
  now: Date
  appVersion: string
  rules?: Partial<RatingRules> | undefined
}

export function startRatingHistory(now: Date): RatingHistory {
  return {
    firstOpenedAt: now.toISOString(),
    goodMoments: 0,
    lastAskedAt: null,
    lastAskedVersion: null,
    openedStoreAt: null,
  }
}

// Whether this is a good time to ask the store for its own window. It never
// looks at what somebody thinks of the app: Google allows no question before
// the window, and Apple counts filtered reviews as manipulation.
export function readRatingAnswer({
  history,
  now,
  appVersion,
  rules,
}: RatingMoment): RatingAnswer {
  const { daysBeforeFirstAsk, goodMomentsBeforeAsk, daysBetweenAsks } = {
    ...usualRatingRules,
    ...rules,
  }

  if (history.openedStoreAt != null) {
    return 'went-to-the-store'
  }

  if (hasWaited(history.firstOpenedAt, now, daysBeforeFirstAsk) == false) {
    return 'new-to-the-app'
  }

  if (history.lastAskedAt != null) {
    if (hasWaited(history.lastAskedAt, now, daysBetweenAsks) == false) {
      return 'asked-lately'
    }

    if (history.lastAskedVersion == appVersion) {
      return 'asked-in-this-version'
    }
  }

  if (history.goodMoments < goodMomentsBeforeAsk) {
    return 'few-good-moments'
  }

  return 'ask'
}

// A date that can't be read, or lies ahead because the clock of the phone was
// changed, counts as not waited yet.
function hasWaited(since: string, now: Date, days: number) {
  const waitedMilliseconds = now.getTime() - Date.parse(since)

  return waitedMilliseconds >= days * MILLISECONDS_IN_DAY
}

export function addGoodMoment(history: RatingHistory): RatingHistory {
  return { ...history, goodMoments: history.goodMoments + 1 }
}

// The store never says whether its window was shown or what was answered, so
// asking alone counts.
export function rememberAsk(
  history: RatingHistory,
  now: Date,
  appVersion: string,
): RatingHistory {
  return {
    ...history,
    goodMoments: 0,
    lastAskedAt: now.toISOString(),
    lastAskedVersion: appVersion,
  }
}

export function rememberStoreVisit(
  history: RatingHistory,
  now: Date,
): RatingHistory {
  return { ...history, openedStoreAt: now.toISOString() }
}

// Opens the page of your app with the field for a review. The id is the number
// in the address of that page.
export function writeAppStoreReviewAddress(appStoreId: string) {
  return `https://apps.apple.com/app/id${appStoreId}?action=write-review`
}

// Google has no address that opens the review itself.
export function writeGooglePlayAddress(packageName: string) {
  return `https://play.google.com/store/apps/details?id=${packageName}`
}

export function pickStoreOfPhone(system: string): MobileAppStore {
  if (system == 'ios' || system == 'macos') {
    return 'apple-app-store'
  }

  return 'google-play'
}
