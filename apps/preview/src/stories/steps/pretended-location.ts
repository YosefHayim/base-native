import { spyOn } from 'storybook/test'

import { placeMemory } from '@/place/device-memory'
import { myPlace } from '@/place/my-place'

// The middle of Lisbon, for a browser that says yes.
const middleOfLisbon: GeolocationCoordinates = {
  latitude: 38.71391,
  longitude: -9.13942,
  accuracy: 35,
  altitude: null,
  altitudeAccuracy: null,
  heading: null,
  speed: null,
  toJSON: writeNothing,
}

const refusal: GeolocationPositionError = {
  code: 1,
  message: 'User denied Geolocation',
  PERMISSION_DENIED: 1,
  POSITION_UNAVAILABLE: 2,
  TIMEOUT: 3,
}

// The stories run in several windows at once, and all windows share one memory.
// So a story knows a place only when it is about one.
export function startWithoutPlace() {
  const memory = spyOn(placeMemory, 'read')

  memory.mockReturnValue(null)

  return function giveMemoryBack() {
    memory.mockRestore()
  }
}

export function pretendToBeInLisbon() {
  return answerWith(function sayYes(tellPlace) {
    tellPlace({ coords: middleOfLisbon, timestamp: 0, toJSON: writeNothing })
  })
}

export function pretendToRefuse() {
  return answerWith(function sayNo(_tellPlace, tellProblem) {
    tellProblem?.(refusal)
  })
}

function answerWith(answer: Geolocation['getCurrentPosition']) {
  const question = spyOn(navigator.geolocation, 'getCurrentPosition')

  spyOn(placeMemory, 'read').mockRestore()
  myPlace.forget()
  question.mockImplementation(answer)

  return function stopPretending() {
    question.mockRestore()
    myPlace.forget()
  }
}

function writeNothing() {
  return {}
}
