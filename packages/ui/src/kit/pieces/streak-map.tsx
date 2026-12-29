import { StreakMap } from 'touchmade/streak-map'

const minutesPerDay = {
  '2027-01-04': 20,
  '2027-01-06': 35,
  '2027-01-07': 10,
  '2027-01-11': 25,
  '2027-01-13': 45,
  '2027-01-14': 30,
  '2027-01-18': 15,
  '2027-01-19': 40,
  '2027-01-21': 60,
  '2027-01-22': 35,
  '2027-01-25': 50,
  '2027-01-27': 20,
  '2027-01-28': 45,
}

export function StreakMapPiece() {
  return (
    <StreakMap
      days={minutesPerDay}
      from={new Date(2026, 10, 2)}
      label="Days you trained"
      to={new Date(2027, 0, 31)}
    />
  )
}
