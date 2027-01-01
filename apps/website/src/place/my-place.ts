import { useSyncExternalStore } from 'react'

import { MY_PLACE, placeMemory } from './device-memory'
import { type RememberedPlace, roundToStreetBlock } from './remembered-place'

export type PlaceSearch =
  | 'not-asked'
  | 'asking'
  | 'no-answer'
  | 'refused'
  | 'not-found'
  | 'not-supported'

interface MyPlace {
  search: PlaceSearch
  // Null until somebody says yes, and again after "Forget my location".
  place: RememberedPlace | null
}

// The browser counts its own time only after a yes. This one also ends the wait
// for somebody who never answers the question.
const WAIT_FOR_ANSWER_MILLISECONDS = 20_000
const WAIT_FOR_PLACE_MILLISECONDS = 15_000
const OLDEST_PLACE_MILLISECONDS = 600_000
const REFUSED_CODE = 1

const nobodyAsked: MyPlace = { search: 'not-asked', place: null }

let shownPlace: MyPlace | null = null
let questionCount = 0
const followers = new Set<() => void>()

// Every component on the page follows the same place, and so do the pages in
// the drawn phones: a browser tells its other windows what was saved.
export const myPlace = {
  // Null means that there is no place, and `search` then says why.
  async ask(): Promise<RememberedPlace | null> {
    if (canAsk() == false) {
      show({ search: 'not-supported', place: null })
      return null
    }

    questionCount += 1

    const question = questionCount
    const lastForgetting = placeMemory.readLastForgetting()

    show({ search: 'asking', place: null })

    return new Promise(function waitForAnswer(answer) {
      function endWithoutPlace(search: PlaceSearch) {
        endQuestion(question, search)
        answer(null)
      }

      setTimeout(function stopWaiting() {
        endWithoutPlace('no-answer')
      }, WAIT_FOR_ANSWER_MILLISECONDS)

      // An answer that comes late is still an answer.
      navigator.geolocation.getCurrentPosition(
        function rememberPlace({ coords }) {
          // Somebody has forgotten the place since, perhaps in another window.
          if (placeMemory.readLastForgetting() != lastForgetting) {
            endWithoutPlace('not-asked')
            return
          }

          const place = roundToStreetBlock(coords, Date.now())

          placeMemory.keep(place)
          show({ search: 'not-asked', place })
          answer(place)
        },
        function explainNoPlace({ code }) {
          if (code == REFUSED_CODE) {
            endWithoutPlace('refused')
            return
          }

          endWithoutPlace('not-found')
        },
        {
          maximumAge: OLDEST_PLACE_MILLISECONDS,
          timeout: WAIT_FOR_PLACE_MILLISECONDS,
        },
      )
    })
  },

  forget() {
    placeMemory.forget()
    show(nobodyAsked)
  },

  read: readShownPlace,
  follow,
}

// A page is built without a place, so its first drawing has none either.
export function useMyPlace(): MyPlace {
  return useSyncExternalStore(myPlace.follow, myPlace.read, readBuiltPlace)
}

function follow(tellFollower: () => void) {
  if (followers.size == 0) {
    globalThis.addEventListener?.('storage', readAgain)
  }

  followers.add(tellFollower)

  return function stopFollowing() {
    followers.delete(tellFollower)

    // Nobody hears now what other windows change, so the next follower reads.
    if (followers.size == 0) {
      globalThis.removeEventListener?.('storage', readAgain)
      shownPlace = null
    }
  }
}

function readShownPlace(): MyPlace {
  if (shownPlace == null) {
    shownPlace = { search: 'not-asked', place: placeMemory.read() }
  }

  return shownPlace
}

function readBuiltPlace(): MyPlace {
  return nobodyAsked
}

// The name is null when the browser has deleted everything.
function readAgain({ key }: StorageEvent) {
  if (key == MY_PLACE || key == null) {
    show({ search: 'not-asked', place: placeMemory.read() })
  }
}

function show(nextPlace: MyPlace) {
  if (followers.size == 0) {
    shownPlace = null
    return
  }

  shownPlace = nextPlace

  for (const tellFollower of followers) {
    tellFollower()
  }
}

// Only the last question may say that it failed, and only while it is open.
function endQuestion(question: number, search: PlaceSearch) {
  const isLastQuestion = question == questionCount
  const isStillOpen =
    shownPlace?.search == 'asking' || shownPlace?.search == 'no-answer'

  if (isLastQuestion && isStillOpen) {
    show({ search, place: null })
  }
}

function canAsk(): boolean {
  return globalThis.isSecureContext == true && 'geolocation' in navigator
}
