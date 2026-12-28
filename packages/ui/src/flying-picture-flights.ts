import type { ReactNode, RefObject } from 'react'
import { Animated, type ViewInstance } from 'react-native'
import { measurePlaces } from './flying-picture-measure'
import {
  isInSight,
  type MeasuredPlaces,
  type PicturePlace,
  readPlaceAtRest,
  readPlaceOnWay,
  readSeenPlace,
} from './flying-picture-way'

export type ViewPlace = RefObject<ViewInstance | null>

export interface ShownPicture {
  id: string
  side: number
  view: ViewPlace
  // The screen it belongs to, or nothing when it stands right in the room.
  screen: ViewPlace | null
  readDrawing: () => ReactNode
  readIsInFront: () => boolean
  setIsHidden: (isHidden: boolean) => void
}

export interface Flight {
  number: number
  pictureId: string
  drawing: ReactNode
  drawnSide: number
  from: PicturePlace
  to: PicturePlace
  // From 0 to 1.
  share: Animated.Value
}

// Knows every picture of the app, and which one of them people look at. When
// another one with the same id takes its place, the picture flies there.
export function createFlights(onFlight: (flight: Flight | null) => void) {
  const picturesInFront = new Map<string, ShownPicture>()
  const lastPlaces = new Map<string, PicturePlace>()
  let room: ViewInstance | null = null
  let shownPictures: ShownPicture[] = []
  let flightNow: Flight | null = null
  let lastNumber = 0
  let isComparing = false
  let canFly = true

  function changeFlight(nextFlight: Flight | null) {
    flightNow = nextFlight
    onFlight(nextFlight)
  }

  function hideEvery(pictureId: string, isHidden: boolean) {
    for (const picture of shownPictures) {
      if (picture.id == pictureId) {
        picture.setIsHidden(isHidden)
      }
    }
  }

  function measure(
    picture: ShownPicture,
    onMeasured: (places: MeasuredPlaces | null) => void,
  ) {
    const screenView = picture.screen?.current ?? room

    if (room == null || picture.view.current == null || screenView == null) {
      onMeasured(null)
      return
    }

    const views = {
      picture: picture.view.current,
      screen: screenView,
      room,
    }

    measurePlaces(views, onMeasured)
  }

  function findStart(
    before: ShownPicture,
    onFound: (place: PicturePlace | null) => void,
  ) {
    // Somebody turned back halfway, so it starts from where it is.
    if (flightNow?.pictureId == before.id) {
      const { from, to, share } = flightNow

      share.stopAnimation(function readShare(sharedWay) {
        onFound(readPlaceOnWay(from, to, sharedWay))
      })
      return
    }

    // Its screen is gone already.
    if (shownPictures.includes(before) == false) {
      onFound(lastPlaces.get(before.id) ?? null)
      return
    }

    measure(before, function readSeen(places) {
      if (places == null) {
        onFound(null)
        return
      }

      onFound(readSeenPlace(places))
    })
  }

  function land(landed: Flight) {
    lastPlaces.set(landed.pictureId, landed.to)
    hideEvery(landed.pictureId, false)

    if (flightNow == landed) {
      changeFlight(null)
    }
  }

  function fly(before: ShownPicture, next: ShownPicture) {
    const pictureId = next.id

    lastNumber += 1
    const number = lastNumber

    if (flightNow != null && flightNow.pictureId != pictureId) {
      land(flightNow)
    }

    // Until its place is known, so nobody sees it twice.
    next.setIsHidden(true)

    function showAtOnce() {
      hideEvery(pictureId, false)
      changeFlight(null)
    }

    findStart(before, function measureEnd(from) {
      measure(next, function start(places) {
        if (number != lastNumber) {
          next.setIsHidden(flightNow?.pictureId == pictureId)
          return
        }

        if (from == null || places == null) {
          showAtOnce()
          return
        }

        const to = readPlaceAtRest(places)

        if (
          isInSight(from, places.roomSize) == false ||
          isInSight(to, places.roomSize) == false
        ) {
          showAtOnce()
          return
        }

        let larger = next

        if (before.side > next.side) {
          larger = before
        }

        hideEvery(pictureId, true)
        changeFlight({
          number,
          pictureId,
          from,
          to,
          drawing: larger.readDrawing(),
          drawnSide: larger.side,
          share: new Animated.Value(0),
        })
      })
    })
  }

  function followFront(pictureId: string) {
    const before = picturesInFront.get(pictureId)
    const next = shownPictures.findLast(function isInFront(picture) {
      return picture.id == pictureId && picture.readIsInFront()
    })

    if (next == null) {
      picturesInFront.delete(pictureId)
      return
    }

    picturesInFront.set(pictureId, next)

    if (before != null && before.view != next.view && canFly) {
      fly(before, next)
    }
  }

  // One screen leaves the front and another one takes it, in any order. So they
  // are compared after both have said so, and before anything is drawn.
  function noticeFront() {
    if (isComparing) {
      return
    }

    isComparing = true
    Promise.resolve().then(function compareAll() {
      isComparing = false

      const pictureIds = new Set(picturesInFront.keys())

      for (const { id } of shownPictures) {
        pictureIds.add(id)
      }

      pictureIds.forEach(followFront)
    })
  }

  return {
    noticeFront,
    land,

    setRoom(nextRoom: ViewInstance | null) {
      room = nextRoom
    },

    setCanFly(isAllowed: boolean) {
      canFly = isAllowed
    },

    add(picture: ShownPicture) {
      shownPictures = [...shownPictures, picture]
      noticeFront()

      return function remove() {
        shownPictures = shownPictures.filter(function isOther(shown) {
          return shown != picture
        })
        noticeFront()
      }
    },
  }
}
