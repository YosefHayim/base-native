import { describe, expect, test } from 'vitest'

import {
  findNextShot,
  findReason,
  type IdentityDocument,
  type IdentityReview,
  listShots,
  listShotsToTake,
  measureFlight,
  placeFrame,
  placeSlots,
  writeReviewKey,
} from './identity-check-rules'

const licence: IdentityDocument = {
  id: 'licence',
  name: 'Driving licence',
  kind: 'card',
}

const passport: IdentityDocument = {
  id: 'passport',
  name: 'Passport',
  kind: 'page',
}

const cutCorner: IdentityReview = {
  status: 'rejected',
  id: 'answer-1',
  problems: [{ step: 'front', reason: 'The top right corner is cut off' }],
}

const expiredLicence: IdentityReview = {
  status: 'rejected',
  id: 'answer-1',
  problems: [{ step: 'document', reason: 'It ran out on 3 March 2027' }],
}

const darkBack: IdentityReview = {
  status: 'rejected',
  id: 'answer-1',
  problems: [{ step: 'back', reason: 'Too dark' }],
}

function takesBothSidesOfACard() {
  expect(listShots(licence)).toEqual(['front', 'back', 'selfie'])
  expect(listShots(passport)).toEqual(['front', 'selfie'])
}

function needsEverythingAtFirst() {
  const shots = listShotsToTake({ document: licence, review: undefined })

  expect(shots).toEqual(['front', 'back', 'selfie'])
}

function takesOnlyTheWrongOneAgain() {
  const shots = listShotsToTake({ document: licence, review: cutCorner })

  expect(shots).toEqual(['front'])
}

function keepsTheFaceForAnotherDocument() {
  const shots = listShotsToTake({ document: licence, review: expiredLicence })

  expect(shots).toEqual(['front', 'back'])
}

function asksForEverythingWhenTheSideIsMissing() {
  const shots = listShotsToTake({ document: passport, review: darkBack })

  expect(shots).toEqual(['front', 'selfie'])
}

describe('which pictures are taken', function describeShots() {
  test(
    'a card is taken from both sides, a passport only at its photo',
    takesBothSidesOfACard,
  )
  test('the first time every picture is needed', needsEverythingAtFirst)
  test(
    'after a no only the wrong picture is taken again',
    takesOnlyTheWrongOneAgain,
  )
  test(
    'another document needs its sides again, but not the face',
    keepsTheFaceForAnotherDocument,
  )
  test(
    'a problem with a side the document lacks asks for everything',
    asksForEverythingWhenTheSideIsMissing,
  )
})

const licenceShots = listShots(licence)

function goesToTheMissingOne() {
  const nextShot = findNextShot({
    shots: licenceShots,
    shot: 'front',
    takenShots: ['front'],
  })

  expect(nextShot).toBe('back')
}

function skipsWhatIsTaken() {
  const nextShot = findNextShot({
    shots: licenceShots,
    shot: 'front',
    takenShots: ['front', 'back'],
  })

  expect(nextShot).toBe('selfie')
}

function endsWhenAllAreThere() {
  const nextShot = findNextShot({
    shots: licenceShots,
    shot: 'front',
    takenShots: ['front', 'back', 'selfie'],
  })

  expect(nextShot).toBeUndefined()
}

function findsTheOneThatWasForgottenEarlier() {
  const nextShot = findNextShot({
    shots: licenceShots,
    shot: 'selfie',
    takenShots: ['back', 'selfie'],
  })

  expect(nextShot).toBe('front')
}

describe('what comes after a picture', function describeNextShot() {
  test('the next picture that is still missing', goesToTheMissingOne)
  test('somebody who went back keeps the other pictures', skipsWhatIsTaken)
  test('nothing, once every picture is there', endsWhenAllAreThere)
  test(
    'an earlier picture that was thrown away comes before sending',
    findsTheOneThatWasForgottenEarlier,
  )
})

function givesTheReasonToItsPicture() {
  expect(findReason(cutCorner, 'front')).toBe('The top right corner is cut off')
  expect(findReason(cutCorner, 'selfie')).toBeUndefined()
}

function knowsTheSameAnswer() {
  expect(writeReviewKey({ ...cutCorner })).toBe(writeReviewKey(cutCorner))
  expect(writeReviewKey(expiredLicence)).not.toBe(writeReviewKey(cutCorner))
}

describe('the answer', function describeAnswer() {
  test(
    'gives the exact reason, and only to the picture it is about',
    givesTheReasonToItsPicture,
  )
  test('is the same one when the app only wrote it again', knowsTheSameAnswer)
})

function keepsTheShapeOfTheCard() {
  const frame = placeFrame({ width: 342, height: 260 }, 'front')

  expect(frame.width / frame.height).toBeCloseTo(85.6 / 54)
  expect(frame.left).toBeGreaterThanOrEqual(22)
  expect(frame.top).toBeGreaterThanOrEqual(22)
  expect(frame.left * 2 + frame.width).toBeCloseTo(342)
}

function staysInsideALowViewfinder() {
  const frame = placeFrame({ width: 296, height: 224 }, 'face')

  expect(frame.top).toBeGreaterThanOrEqual(22)
  expect(frame.top + frame.height).toBeLessThanOrEqual(202)
}

function neverGetsSmallerThanNothing() {
  expect(placeFrame({ width: 20, height: 20 }, 'face').width).toBe(0)
}

describe('the frame over the camera', function describeFrame() {
  test('keeps the shape of the card and stays inside', keepsTheShapeOfTheCard)
  test('stays inside a low viewfinder too', staysInsideALowViewfinder)
  test('has no size below nothing in a tiny room', neverGetsSmallerThanNothing)
})

const bar = { left: 12, top: 40, width: 366, height: 52 }

function startsWhereReadingStarts() {
  const [front, face] = placeSlots({
    room: bar,
    shapes: ['page', 'face'],
    isRightToLeft: false,
  })
  const [hebrewFront, hebrewFace] = placeSlots({
    room: bar,
    shapes: ['page', 'face'],
    isRightToLeft: true,
  })

  expect(Number(front?.left)).toBeLessThan(Number(face?.left))
  expect(Number(hebrewFront?.left)).toBeGreaterThan(Number(hebrewFace?.left))
}

function landsOnItsPlace() {
  const flight = measureFlight(
    { left: 40, top: 200, width: 300, height: 200 },
    { left: 170, top: 45, width: 30, height: 20 },
  )

  expect(flight).toEqual({ moveX: -5, moveY: -245, scale: 0.1 })
}

describe('the small places in the bar', function describeSlots() {
  test('start on the left, or on the right in Hebrew', startsWhereReadingStarts)
  test('a picture lands exactly on its place', landsOnItsPlace)
})
