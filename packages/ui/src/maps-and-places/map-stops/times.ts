import type { ReorderListItem } from '../lists-and-tables/reorder-list-rules'
import type { MapStopsWords } from './map-stops-words'

export interface MapStop extends ReorderListItem {
  // Minutes spent there.
  stay?: number
  // Minutes after midnight, so 17:30 is 1050.
  closes?: number
}

export type ReadTravelMinutes = (from: MapStop, to: MapStop) => number

interface StopsPlan {
  stops: readonly MapStop[]
  startsAt: number
  readTravelMinutes: ReadTravelMinutes
}

export interface PlannedStop {
  stop: MapStop
  position: number
  travelMinutes: number
  arrives: number
  leaves: number
  isTooLate: boolean
}

export function planStops({
  stops,
  startsAt,
  readTravelMinutes,
}: StopsPlan): PlannedStop[] {
  const plannedStops: PlannedStop[] = []

  for (const stop of stops) {
    const previous = plannedStops.at(-1)
    let travelMinutes = 0
    let arrives = startsAt

    if (previous != null) {
      travelMinutes = readTravelMinutes(previous.stop, stop)
      arrives = previous.leaves + travelMinutes
    }

    plannedStops.push({
      stop,
      position: plannedStops.length + 1,
      travelMinutes,
      arrives,
      leaves: arrives + (stop.stay ?? 0),
      isTooLate: stop.closes != null && arrives >= stop.closes,
    })
  }

  return plannedStops
}

interface SheetRelease {
  open: boolean
  movedDown: number
  // How far the sheet is let down now, and how far when it is open and closed.
  shift: number
  openShift: number
  closedShift: number
}

const SMALLEST_DRAG = 5
const FAR_ENOUGH = 0.25

// A quarter of the way is enough: nobody drags a sheet a little for no reason.
export function pickSheetEnd({
  open,
  movedDown,
  shift,
  openShift,
  closedShift,
}: SheetRelease): boolean {
  const isPress = Math.abs(movedDown) < SMALLEST_DRAG

  if (isPress) {
    return open == false
  }

  const way = Math.max(closedShift - openShift, 1)
  const downShare = (shift - openShift) / way

  if (open) {
    return downShare < FAR_ENOUGH
  }

  return downShare < 1 - FAR_ENOUGH
}

export function measureTotalMinutes(
  plannedStops: readonly PlannedStop[],
): number {
  const first = plannedStops.at(0)
  const last = plannedStops.at(-1)

  if (first == null || last == null) {
    return 0
  }

  return last.leaves - first.arrives
}

export function formatDuration(minutes: number, words: MapStopsWords): string {
  const wholeMinutes = Math.round(minutes)
  const hours = Math.floor(wholeMinutes / 60)
  const restMinutes = wholeMinutes % 60

  if (hours == 0) {
    return words.minutes(restMinutes)
  }

  if (restMinutes == 0) {
    return words.hours(hours)
  }

  return words.hoursAndMinutes(hours, restMinutes)
}

// While a row is carried, the map already shows the new order. A stop the app
// has changed or removed in the meantime is always read from the app's list.
export function orderStops(
  stops: readonly MapStop[],
  carriedOrder: readonly string[],
): readonly MapStop[] {
  if (carriedOrder.length != stops.length) {
    return stops
  }

  const orderedStops: MapStop[] = []

  for (const id of carriedOrder) {
    const carriedStop = stops.find(function hasId(stop) {
      return stop.id == id
    })

    if (carriedStop == null) {
      return stops
    }

    orderedStops.push(carriedStop)
  }

  return orderedStops
}
