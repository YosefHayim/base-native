import copy from '@/copy/grouped-bars.json'

const DAYS_IN_WEEK = 7

export interface FerryTickets {
  adults: readonly number[]
  children: readonly number[]
}

// 26 weeks of invented tickets from Monday 4 January 2027.
export function listFerrySeries({ adults, children }: FerryTickets) {
  return [
    { name: copy.adults, readings: adults.map(labelWeek) },
    { name: copy.children, readings: children.map(labelWeek) },
  ]
}

function labelWeek(amount: number, place: number) {
  const monday = new Date(2027, 0, 4 + place * DAYS_IN_WEEK)

  return {
    label: `${monday.getDate()} ${copy.months[monday.getMonth()]}`,
    amount,
  }
}
