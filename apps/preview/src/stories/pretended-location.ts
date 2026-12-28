import { spyOn } from 'storybook/test'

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
