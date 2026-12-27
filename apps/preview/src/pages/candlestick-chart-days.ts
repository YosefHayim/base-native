import type { CandleDay } from 'base-native/candlestick-chart'

import copy from '@/copy/candlestick-chart.json'

const FRIDAY = 5
const DAYS_IN_WEEK = 7
const ONE_THOUSAND = 1000

// 64 invented trading days from Monday 4 January 2027.
export const harbourDays = joinDays()

function joinDays(): CandleDay[] {
  const { opens, highs, lows, closes, volumes } = copy.harbour

  return opens.map(function joinDay(open, place) {
    return {
      label: writeTradingDay(place),
      open,
      high: highs[place] ?? open,
      low: lows[place] ?? open,
      close: closes[place] ?? open,
      volume: (volumes[place] ?? 0) * ONE_THOUSAND,
    }
  })
}

// Nobody trades on a weekend, so every fifth day is followed by a Monday.
function writeTradingDay(place: number): string {
  const week = Math.floor(place / FRIDAY)
  const daysOn = week * DAYS_IN_WEEK + (place % FRIDAY)
  const day = new Date(2027, 0, 4 + daysOn)

  return `${day.getDate()} ${copy.months[day.getMonth()]}`
}
