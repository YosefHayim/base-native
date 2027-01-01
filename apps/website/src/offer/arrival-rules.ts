const SECONDS_BEFORE_OFFER = 40
const PAGES_BEFORE_OFFER = 2
const SECONDS_TO_LOOK_AT_PAGE = 3
const DAYS_OF_REST = 60
const MILLISECONDS_IN_DAY = 24 * 60 * 60 * 1000

export interface OfferMemory {
  closedAt: number | null
  savedEmail: string | null
}

export interface Visit {
  pathname: string
  pagesOpened: number
  secondsOnPage: number
  secondsOnSite: number
}

export type OfferPlace = 'nowhere' | 'tab' | 'popup'

interface OfferMoment {
  memory: OfferMemory
  visit: Visit
  now: number
  isPageBusy: boolean
}

export function startVisit(pathname: string): Visit {
  return { pathname, pagesOpened: 1, secondsOnPage: 0, secondsOnSite: 0 }
}

export function addSecond(visit: Visit, pathname: string): Visit {
  const secondsOnSite = visit.secondsOnSite + 1

  if (pathname != visit.pathname) {
    return {
      pathname,
      pagesOpened: visit.pagesOpened + 1,
      secondsOnPage: 1,
      secondsOnSite,
    }
  }

  return { ...visit, secondsOnPage: visit.secondsOnPage + 1, secondsOnSite }
}

export function chooseOfferPlace({
  memory,
  visit,
  now,
  isPageBusy,
}: OfferMoment): OfferPlace {
  // Whoever just bought is not asked for anything.
  if (visit.pathname == '/thank-you') {
    return 'nowhere'
  }

  if (memory.savedEmail != null || wasClosedLately(memory, now)) {
    return 'tab'
  }

  if (isPageBusy || visit.secondsOnPage < SECONDS_TO_LOOK_AT_PAGE) {
    return 'nowhere'
  }

  const hasUsedSite =
    visit.pagesOpened >= PAGES_BEFORE_OFFER ||
    visit.secondsOnSite >= SECONDS_BEFORE_OFFER

  if (hasUsedSite) {
    return 'popup'
  }

  return 'nowhere'
}

function wasClosedLately({ closedAt }: OfferMemory, now: number) {
  if (closedAt == null) {
    return false
  }

  return now - closedAt < DAYS_OF_REST * MILLISECONDS_IN_DAY
}
