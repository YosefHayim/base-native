import type { IconName } from '../icons/icon/icon'
import type {
  TimelineMoment,
  TimelineStatus,
} from '../lists-and-tables/timeline'

export interface TrackingStop {
  id: string
  title: string
  // Where, or what happens there.
  line?: string
  // Already written, such as Tue 08:40.
  time?: string
  // What rides on the road while the parcel is here.
  sign?: IconName
}

interface TrackedStops {
  stops: readonly TrackingStop[]
  currentStopId: string
}

// Null for a stop that isn't in the list. Then nobody knows what is behind the
// parcel and what is still to come.
export function findCurrentPlace({
  stops,
  currentStopId,
}: TrackedStops): number | null {
  const place = stops.findIndex(function isCurrent(stop) {
    return stop.id == currentStopId
  })

  if (place == -1) {
    return null
  }

  return place
}

export function isDelivered(trackedStops: TrackedStops): boolean {
  const lastPlace = trackedStops.stops.length - 1

  return lastPlace > 0 && findCurrentPlace(trackedStops) == lastPlace
}

// 0 at the first stop, 1 at the door.
export function readRoadShare(trackedStops: TrackedStops): number {
  const lastPlace = trackedStops.stops.length - 1
  const currentPlace = findCurrentPlace(trackedStops)

  if (lastPlace < 1 || currentPlace == null) {
    return 0
  }

  return currentPlace / lastPlace
}

export function listTrackingMoments(
  trackedStops: TrackedStops,
): TimelineMoment[] {
  const currentPlace = findCurrentPlace(trackedStops)
  const wasDelivered = isDelivered(trackedStops)

  if (currentPlace == null) {
    return []
  }

  return trackedStops.stops.map(function writeMoment(stop, place) {
    const { id, title, line = '', time = '' } = stop
    let status: TimelineStatus = 'upcoming'

    if (place == currentPlace) {
      status = 'current'
    }

    // Nothing is still going on once it stands at the door.
    if (place < currentPlace || wasDelivered) {
      status = 'done'
    }

    return { id, title, detail: line, whenLabel: time, status }
  })
}
