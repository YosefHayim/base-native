import type { IconName } from './icon'
import type { TimelineMoment, TimelineStatus } from './timeline'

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

export function findCurrentPlace({ stops, currentStopId }: TrackedStops) {
  const place = stops.findIndex(function isCurrent(stop) {
    return stop.id == currentStopId
  })

  // A stop that the app doesn't list yet must not break the screen.
  return Math.max(0, place)
}

export function isDelivered(trackedStops: TrackedStops): boolean {
  const lastPlace = trackedStops.stops.length - 1

  return lastPlace > 0 && findCurrentPlace(trackedStops) == lastPlace
}

// 0 at the first stop, 1 at the door.
export function readRoadShare(trackedStops: TrackedStops): number {
  const lastPlace = trackedStops.stops.length - 1

  if (lastPlace < 1) {
    return 0
  }

  return findCurrentPlace(trackedStops) / lastPlace
}

export function listTrackingMoments(
  trackedStops: TrackedStops,
): TimelineMoment[] {
  const currentPlace = findCurrentPlace(trackedStops)
  const wasDelivered = isDelivered(trackedStops)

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
