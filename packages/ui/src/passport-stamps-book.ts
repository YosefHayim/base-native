import {
  countPages,
  findPageOfStamp,
  type PassportStamp,
  STAMPS_ON_A_PAGE,
} from './passport-stamps-rules'

// The id of the stamp that lies there, or null where one was taken away.
export type Seat = string | null

export interface StampLanding {
  stampId: string
  // In milliseconds, so that the page has turned and stamps take turns.
  landsAfter: number
}

export interface TurningPage {
  page: number
  goes: 'forward' | 'back'
}

export interface OpenBook {
  seats: readonly Seat[]
  page: number
  // The page that is still turning away, or the one that is coming back.
  turning: TurningPage | null
  landings: readonly StampLanding[]
  chosenId: string | null
}

interface ArrivingStamps {
  book: OpenBook
  stampIds: readonly string[]
  isMotionReduced: boolean
}

export interface SeatedStamp {
  stamp: PassportStamp
  // Its place on the page, from 0 to 5.
  seat: number
}

export const TURN_MILLISECONDS = 560
const MILLISECONDS_BETWEEN_STAMPS = 650

export function isEveryStampSeated(
  seats: readonly Seat[],
  stampIds: readonly string[],
): boolean {
  const hasNewStamp = stampIds.some(function isMissing(id) {
    return seats.includes(id) == false
  })
  const hasLostStamp = seats.some(function isLost(id) {
    return id != null && stampIds.includes(id) == false
  })

  return hasNewStamp == false && hasLostStamp == false
}

// Ink doesn't move: a stamp that is taken away leaves a gap, and new ones come
// after the last. A list without any known stamp is another book.
export function keepSeats(
  seats: readonly Seat[],
  stampIds: readonly string[],
): readonly Seat[] {
  const keptSeats = seats.map(function keepOrClear(id) {
    if (id != null && stampIds.includes(id)) {
      return id
    }

    return null
  })
  const seatsUsed =
    keptSeats.findLastIndex(function isTaken(id) {
      return id != null
    }) + 1

  return [...keptSeats.slice(0, seatsUsed), ...listNewIds(seats, stampIds)]
}

export function listNewIds(
  seats: readonly Seat[],
  stampIds: readonly string[],
): readonly string[] {
  return stampIds.filter(function isNew(id) {
    return seats.includes(id) == false
  })
}

export function listStampsOnPage(
  seats: readonly Seat[],
  stamps: readonly PassportStamp[],
  page: number,
): readonly SeatedStamp[] {
  const firstSeat = page * STAMPS_ON_A_PAGE
  const seatsOnPage = seats.slice(firstSeat, firstSeat + STAMPS_ON_A_PAGE)

  const seatedStamps = stamps.map(function findSeat(stamp) {
    return { stamp, seat: seatsOnPage.indexOf(stamp.id) }
  })

  return seatedStamps.filter(function isOnPage({ seat }) {
    return seat >= 0
  })
}

// The book after the app has added or taken away stamps. New ones open it at
// their page and come down there, and those still in the air go on.
export function receiveStamps({
  book,
  stampIds,
  isMotionReduced,
}: ArrivingStamps): OpenBook {
  const seats = keepSeats(book.seats, stampIds)
  const newIds = listNewIds(book.seats, stampIds)
  const lastNewId = newIds.at(-1)

  if (lastNewId == null) {
    return takeStampsAway(book, seats)
  }

  const page = findPageOfStamp(seats.indexOf(lastNewId))
  let { turning } = book
  let waitForPage = 0

  if (page != book.page) {
    turning = planTurn({ from: book.page, to: page, isMotionReduced })
  }

  if (turning != null) {
    waitForPage = TURN_MILLISECONDS
  }

  const newIdsOnPage = newIds.filter(function isOnOpenPage(id) {
    return findPageOfStamp(seats.indexOf(id)) == page
  })
  const newLandings = newIdsOnPage.map(function takeTurns(id, stampsBefore) {
    return {
      stampId: id,
      landsAfter: waitForPage + stampsBefore * MILLISECONDS_BETWEEN_STAMPS,
    }
  })

  return {
    seats,
    page,
    turning,
    landings: [...listLandingsOnPage(book, seats, page), ...newLandings],
    chosenId: null,
  }
}

function takeStampsAway(book: OpenBook, seats: readonly Seat[]): OpenBook {
  const page = Math.min(book.page, countPages(seats.length) - 1)
  let { turning, chosenId } = book

  if (page != book.page) {
    turning = null
  }

  if (seats.includes(chosenId) == false) {
    chosenId = null
  }

  return {
    seats,
    page,
    turning,
    landings: listLandingsOnPage(book, seats, page),
    chosenId,
  }
}

function listLandingsOnPage(
  book: OpenBook,
  seats: readonly Seat[],
  page: number,
): readonly StampLanding[] {
  return book.landings.filter(function isStillOnPage({ stampId }) {
    const seat = seats.indexOf(stampId)

    return seat >= 0 && findPageOfStamp(seat) == page
  })
}

interface PageTurn {
  from: number
  to: number
  isMotionReduced: boolean
}

export function planTurn({
  from,
  to,
  isMotionReduced,
}: PageTurn): TurningPage | null {
  if (from == to || isMotionReduced) {
    return null
  }

  if (to > from) {
    return { page: from, goes: 'forward' }
  }

  return { page: to, goes: 'back' }
}
