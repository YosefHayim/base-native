import type { Place } from './geography'

export interface SunDay {
  // Minutes after midnight, on the clock of this device.
  sunrise: number
  sunset: number
  now: number
}

const MILLISECONDS_PER_DAY = 86_400_000
const MINUTES_IN_DAY = 1440
const MINUTES_PER_DEGREE = 4
const HALF_TURN = 180
// Air bends the light, so the sun shows a little before it is above the ground.
const SUNRISE_ANGLE = -0.833
const LONGEST_LIGHT = 0.9999

// The short form of the calculation by the American weather service NOAA, right
// to about two minutes. Nothing has to be asked from a server.
export function readSunDay(place: Place, date: Date): SunDay {
  const yearTurn = readYearTurn(date)
  const sunLatitude = readSunLatitude(yearTurn)
  const halfDay = readHalfDayDegrees(toRadians(place.latitude), sunLatitude)

  const noonInLondon =
    MINUTES_IN_DAY / 2 -
    MINUTES_PER_DEGREE * place.longitude -
    readClockError(yearTurn)
  const noonHere = noonInLondon - date.getTimezoneOffset()
  const halfDayMinutes = halfDay * MINUTES_PER_DEGREE

  return {
    sunrise: keepOnClock(noonHere - halfDayMinutes),
    sunset: keepOnClock(noonHere + halfDayMinutes),
    now: date.getHours() * 60 + date.getMinutes(),
  }
}

export function writeClock(minute: number): string {
  const hours = String(Math.floor(minute / 60)).padStart(2, '0')
  const minutes = String(minute % 60).padStart(2, '0')

  return `${hours}:${minutes}`
}

// How far the earth is on its way around the sun, in radians.
function readYearTurn(date: Date): number {
  const yearStart = new Date(date.getFullYear(), 0, 1)
  const milliseconds = date.getTime() - yearStart.getTime()
  const day = Math.floor(milliseconds / MILLISECONDS_PER_DAY)

  return ((2 * Math.PI) / 365) * day
}

// Over which latitude the sun stands at noon, in radians.
function readSunLatitude(yearTurn: number): number {
  return (
    0.006918 -
    0.399912 * Math.cos(yearTurn) +
    0.070257 * Math.sin(yearTurn) -
    0.006758 * Math.cos(2 * yearTurn) +
    0.000907 * Math.sin(2 * yearTurn) -
    0.002697 * Math.cos(3 * yearTurn) +
    0.00148 * Math.sin(3 * yearTurn)
  )
}

// The sun is up to 16 minutes early or late, because the way is not a circle.
function readClockError(yearTurn: number): number {
  return (
    229.18 *
    (0.000075 +
      0.001868 * Math.cos(yearTurn) -
      0.032077 * Math.sin(yearTurn) -
      0.014615 * Math.cos(2 * yearTurn) -
      0.040849 * Math.sin(2 * yearTurn))
  )
}

function readHalfDayDegrees(latitude: number, sunLatitude: number): number {
  const lightShare =
    Math.sin(toRadians(SUNRISE_ANGLE)) /
      (Math.cos(latitude) * Math.cos(sunLatitude)) -
    Math.tan(latitude) * Math.tan(sunLatitude)

  // Near the poles the sun can stay up or down for the whole day.
  const possibleShare = Math.max(
    -LONGEST_LIGHT,
    Math.min(lightShare, LONGEST_LIGHT),
  )

  return (Math.acos(possibleShare) * HALF_TURN) / Math.PI
}

function keepOnClock(minute: number): number {
  const wholeMinute = Math.round(minute)

  return (wholeMinute + MINUTES_IN_DAY * 2) % MINUTES_IN_DAY
}

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / HALF_TURN
}
