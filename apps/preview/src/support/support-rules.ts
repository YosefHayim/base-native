const COMPONENTS_BEFORE_ASKING = 3
const DAYS_OF_REST = 90
// In pixels. The card, its small cup and the room around them just fit.
const LOWEST_WINDOW = 340
const MILLISECONDS_IN_DAY = 24 * 60 * 60 * 1000

interface AskingMoment {
  // How many different components were copied in this visit.
  copiedCount: number
  isConsentOpen: boolean
  isPageBusy: boolean
  windowHeight: number
}

export function isMomentToAsk({
  copiedCount,
  isConsentOpen,
  isPageBusy,
  windowHeight,
}: AskingMoment): boolean {
  if (isConsentOpen || isPageBusy) {
    return false
  }

  if (windowHeight < LOWEST_WINDOW) {
    return false
  }

  return copiedCount >= COMPONENTS_BEFORE_ASKING
}

export function wasAskedLately(askedAt: number | null, now: number): boolean {
  if (askedAt == null) {
    return false
  }

  return now - askedAt < DAYS_OF_REST * MILLISECONDS_IN_DAY
}
