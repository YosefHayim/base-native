export interface StayDates {
  from: Date | null
  to: Date | null
}

const pricePerNight = 140
const pickupPrice = 35

export function countNights(dates: StayDates): number {
  if (dates.from == null || dates.to == null) {
    return 0
  }

  const millisecondsPerDay = 24 * 60 * 60 * 1000
  const stayMilliseconds = dates.to.getTime() - dates.from.getTime()

  return Math.round(stayMilliseconds / millisecondsPerDay)
}

export function readStayPrice(nightCount: number, hasPickup: boolean): number {
  const nightsPrice = nightCount * pricePerNight

  if (hasPickup && nightCount > 0) {
    return nightsPrice + pickupPrice
  }

  return nightsPrice
}

export function writeNightCount(nightCount: number): string {
  if (nightCount == 1) {
    return '1 night'
  }

  return `${nightCount} nights`
}
