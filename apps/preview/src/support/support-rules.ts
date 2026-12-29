const COMPONENTS_BEFORE_ASKING = 3
const DAYS_OF_REST = 90
const MILLISECONDS_IN_DAY = 24 * 60 * 60 * 1000

interface AskingMoment {
  // How many different components were copied in this visit.
  copiedCount: number
  isConsentOpen: boolean
  isPageBusy: boolean
}

export function isMomentToAsk({
  copiedCount,
  isConsentOpen,
  isPageBusy,
}: AskingMoment): boolean {
  if (isConsentOpen || isPageBusy) {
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
