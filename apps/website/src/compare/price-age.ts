const MONTHS_THAT_PRICES_LAST = 3

export function arePricesOld(checkedOn: string, today: Date) {
  const lastGoodDay = new Date(checkedOn)

  lastGoodDay.setUTCMonth(lastGoodDay.getUTCMonth() + MONTHS_THAT_PRICES_LAST)

  return today > lastGoodDay
}
