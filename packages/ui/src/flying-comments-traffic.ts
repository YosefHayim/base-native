export interface FlyingComment {
  id: string
  text: string
  name?: string
  // From the person who holds this phone. It never gets lost in the crowd.
  own?: boolean
}

export interface Flight {
  comment: FlyingComment
  lane: number
  // Its end is not in the picture yet, so nothing can follow it in its lane.
  isEntering: boolean
}

export interface CommentTraffic {
  laneCount: number
  lastLane: number
  // How many comments may wait for a free lane.
  waitingLimit: number
  waiting: readonly FlyingComment[]
  flights: readonly Flight[]
  knownIds: ReadonlySet<string>
}

export type TrafficEvent =
  | { kind: 'measured'; laneCount: number }
  | { kind: 'arrived'; comments: readonly FlyingComment[] }
  | { kind: 'entered'; id: string }
  | { kind: 'gone'; id: string }

export function createTraffic(waitingLimit: number): CommentTraffic {
  return {
    laneCount: 0,
    lastLane: -1,
    waitingLimit,
    waiting: [],
    flights: [],
    knownIds: new Set(),
  }
}

export function followTraffic(
  traffic: CommentTraffic,
  event: TrafficEvent,
): CommentTraffic {
  switch (event.kind) {
    case 'measured':
      return launchWaiting({ ...traffic, laneCount: event.laneCount })

    case 'arrived':
      return addComments(traffic, event.comments)

    case 'entered':
      return launchWaiting({
        ...traffic,
        flights: traffic.flights.map(function openLane(flight) {
          if (flight.comment.id == event.id) {
            return { ...flight, isEntering: false }
          }

          return flight
        }),
      })

    case 'gone':
      return {
        ...traffic,
        flights: traffic.flights.filter(function staysInPicture({ comment }) {
          return comment.id != event.id
        }),
      }
  }
}

// The app hands over its whole list each time. Only new comments fly.
function addComments(
  traffic: CommentTraffic,
  comments: readonly FlyingComment[],
): CommentTraffic {
  const newComments = comments.filter(function isNew({ id, text }) {
    return traffic.knownIds.has(id) == false && text.trim() != ''
  })

  if (newComments.length == 0) {
    return traffic
  }

  const newIds = newComments.map(function readId({ id }) {
    return id
  })
  const nextTraffic = launchWaiting({
    ...traffic,
    knownIds: new Set([...traffic.knownIds, ...newIds]),
    waiting: [...traffic.waiting, ...newComments],
  })

  return {
    ...nextTraffic,
    waiting: keepNewest(nextTraffic.waiting, traffic.waitingLimit),
  }
}

function launchWaiting(traffic: CommentTraffic): CommentTraffic {
  let nextTraffic = traffic

  while (nextTraffic.waiting.length > 0) {
    const lane = findFreeLane(nextTraffic)
    const comment = pickNextComment(nextTraffic.waiting)

    if (lane == null || comment == null) {
      return nextTraffic
    }

    nextTraffic = {
      ...nextTraffic,
      lastLane: lane,
      flights: [...nextTraffic.flights, { comment, lane, isEntering: true }],
      waiting: nextTraffic.waiting.filter(function stillWaits(waitingComment) {
        return waitingComment != comment
      }),
    }
  }

  return nextTraffic
}

// The lanes take turns, so the upper ones aren't always the full ones.
function findFreeLane({
  laneCount,
  lastLane,
  flights,
}: CommentTraffic): number | null {
  const lanes = [...Array(laneCount).keys()]
  const freeLanes = lanes.filter(function isFree(lane) {
    return flights.every(function leavesRoom(flight) {
      return flight.lane != lane || flight.isEntering == false
    })
  })
  const nextLane = freeLanes.find(function comesNext(lane) {
    return lane > lastLane
  })

  return nextLane ?? freeLanes[0] ?? null
}

function pickNextComment(
  waiting: readonly FlyingComment[],
): FlyingComment | undefined {
  const ownComment = waiting.find(function isFromPerson({ own: isOwn }) {
    return isOwn == true
  })

  return ownComment ?? waiting[0]
}

// A comment that waited too long says something about a moment that is over.
function keepNewest(
  waiting: readonly FlyingComment[],
  waitingLimit: number,
): FlyingComment[] {
  const others = waiting.filter(function isFromOthers({ own: isOwn }) {
    return isOwn != true
  })
  const lateCount = Math.max(others.length - waitingLimit, 0)
  const lateComments = new Set(others.slice(0, lateCount))

  return waiting.filter(function isInTime(comment) {
    return lateComments.has(comment) == false
  })
}
