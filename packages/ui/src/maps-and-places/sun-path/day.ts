import {
  MINUTES_IN_DAY,
  MINUTES_IN_HOUR,
} from '../../dates-and-times/time-units'
import type { Direction } from '../../design/direction'
import { keepBetween } from '../../device/keep-between'
import { FULL_TURN } from '../../motion/angles'

export interface SunPathMark {
  minute: number
  label: string
}

export interface SunTimes {
  sunrise: number
  sunset: number
}

interface SkySize {
  width: number
  height: number
}

export type SkyPlan = SunTimes & SkySize

interface SunMoment {
  minute: number
  plan: SkyPlan
  sunRadius: number
}

export interface PlacedLabel {
  start: number
  width: number
}

interface LabelSpot {
  across: number
  width: number
}

interface SunDrag {
  startMinute: number
  movedX: number
  width: number
  direction: Direction
}

interface SunKey {
  key: string
  minute: number
  step: number
  direction: Direction
}

export const LAST_MINUTE = MINUTES_IN_DAY - 1

const LABEL_GAP = 8
const SIDE_ROOM = 16
const TOP_ROOM = 44
const BOTTOM_ROOM = 18
const MOON_FADE_DISTANCE = 5
const SPOT_FADE_DISTANCE = 4

export function keepInDay(minute: number): number {
  const wholeMinute = Math.round(minute)

  return keepBetween(wholeMinute, 0, LAST_MINUTE)
}

export function writeTime(minute: number): string {
  const hours = Math.floor(minute / MINUTES_IN_HOUR)
  const minutes = minute % MINUTES_IN_HOUR

  return `${padTwoDigits(hours)}:${padTwoDigits(minutes)}`
}

function padTwoDigits(count: number): string {
  return String(count).padStart(2, '0')
}

// The real curve of the sun: a cosine around solar noon, moved down until it
// meets the horizon exactly at sunrise and sunset. Above 0 it is day.
export function measureSunHeight(minute: number, times: SunTimes): number {
  const dayLength = measureDayLength(times)
  const solarNoon = times.sunrise + dayLength / 2
  const turnFromNoon = ((minute - solarNoon) / MINUTES_IN_DAY) * FULL_TURN

  return Math.cos(turnFromNoon) - readHorizonLevel(times)
}

// Far in the north the summer sun can set after midnight.
function measureDayLength({ sunrise, sunset }: SunTimes): number {
  if (sunset < sunrise) {
    return sunset - sunrise + MINUTES_IN_DAY
  }

  return sunset - sunrise
}

function readHorizonLevel(times: SunTimes): number {
  const dayLength = measureDayLength(times)
  const halfDayTurn = (dayLength / 2 / MINUTES_IN_DAY) * FULL_TURN

  return Math.cos(halfDayTurn)
}

export function placeAcross(minute: number, width: number): number {
  const travel = width - SIDE_ROOM * 2

  return SIDE_ROOM + (minute / MINUTES_IN_DAY) * travel
}

export function placeDown(minute: number, plan: SkyPlan): number {
  const highestSun = 1 - readHorizonLevel(plan)
  const shareFromTop = (highestSun - measureSunHeight(minute, plan)) / 2

  return TOP_ROOM + shareFromTop * (plan.height - TOP_ROOM - BOTTOM_ROOM)
}

export function placeHorizon(plan: SkyPlan): number {
  return placeDown(plan.sunrise, plan)
}

// The moon starts to show only once the whole sun is behind the horizon.
export function measureMoonOpacity({
  minute,
  plan,
  sunRadius,
}: SunMoment): number {
  const sunTop = placeDown(minute, plan) - sunRadius
  const sunkBelowHorizon = sunTop - placeHorizon(plan)

  return keepBetweenZeroAndOne(sunkBelowHorizon / MOON_FADE_DISTANCE)
}

// A spot makes way while the sun or the moon stands on it.
export function measureSpotOpacity(
  markMinute: number,
  { minute, plan, sunRadius }: SunMoment,
): number {
  const across =
    placeAcross(markMinute, plan.width) - placeAcross(minute, plan.width)
  const down = placeDown(markMinute, plan) - placeDown(minute, plan)
  const freeDistance = Math.hypot(across, down) - sunRadius

  return keepBetweenZeroAndOne(freeDistance / SPOT_FADE_DISTANCE)
}

function keepBetweenZeroAndOne(opacity: number): number {
  return keepBetween(opacity, 0, 1)
}

export function dragSun({
  startMinute,
  movedX,
  width,
  direction,
}: SunDrag): number {
  const travel = width - SIDE_ROOM * 2
  const movedMinutes = (movedX / travel) * MINUTES_IN_DAY

  if (direction == 'rtl') {
    return startMinute - movedMinutes
  }

  return startMinute + movedMinutes
}

export function readTappedMinute(
  tappedX: number,
  width: number,
  direction: Direction,
): number {
  if (direction == 'rtl') {
    return dragSun({
      startMinute: 0,
      movedX: tappedX - (width - SIDE_ROOM),
      width,
      direction,
    })
  }

  return dragSun({
    startMinute: 0,
    movedX: tappedX - SIDE_ROOM,
    width,
    direction,
  })
}

export function readKeyedMinute({
  key,
  minute,
  step,
  direction,
}: SunKey): number | null {
  switch (key) {
    case 'ArrowRight':
      if (direction == 'rtl') {
        return minute - step
      }

      return minute + step

    case 'ArrowLeft':
      if (direction == 'rtl') {
        return minute + step
      }

      return minute - step

    case 'ArrowUp':
      return minute + step

    case 'ArrowDown':
      return minute - step

    case 'PageUp':
      return minute + MINUTES_IN_HOUR

    case 'PageDown':
      return minute - MINUTES_IN_HOUR

    case 'Home':
      return 0

    case 'End':
      return LAST_MINUTE

    default:
      return null
  }
}

// Every label stands under its spot. One that would lie on its neighbour moves
// away just as far as needed, first to the end, then back from the edge.
export function placeLabels(
  spots: readonly LabelSpot[],
  width: number,
): PlacedLabel[] {
  const gapsWidth = LABEL_GAP * (spots.length - 1)
  const fairShare = Math.floor((width - gapsWidth) / spots.length)

  const labels = spots.map(function standUnderSpot(spot) {
    const labelWidth = Math.min(spot.width, fairShare)

    return { start: spot.across - labelWidth / 2, width: labelWidth }
  })

  let firstFreeStart = 0

  for (const label of labels) {
    label.start = Math.max(label.start, firstFreeStart)
    firstFreeStart = label.start + label.width + LABEL_GAP
  }

  let lastFreeEnd = width

  for (const label of [...labels].reverse()) {
    label.start = Math.min(label.start, lastFreeEnd - label.width)
    lastFreeEnd = label.start - LABEL_GAP
  }

  return labels
}
