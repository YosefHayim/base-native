import { expect, test } from 'vitest'

import { readQrModules } from './qr-code'
import { listDarkSquares, planQrChange, type QrSquare } from './qr-journeys'

const diningRoom = readQrModules('WIFI:T:WPA;S:Fig and Oak;P:olive-tree-2027;;')
const garden = readQrModules(
  'WIFI:T:WPA;S:Fig and Oak Garden;P:lemon-grove-27;;',
)

function nameSquares(squares: readonly QrSquare[]) {
  const names = squares.map(function toName({ x, y }) {
    return `${x} ${y}`
  })

  return names.sort()
}

test('the squares arrive as exactly the new code, so a camera can read it', function arrives() {
  const change = planQrChange(diningRoom, garden)
  const arrivedSquares = change.journeys.flatMap(function readArrived(journey) {
    return journey.squares
  })

  const shownAtTheEnd = [
    ...change.staying,
    ...arrivedSquares,
    ...change.arriving,
  ]

  expect(nameSquares(shownAtTheEnd)).toEqual(
    nameSquares(listDarkSquares(garden)),
  )
})

test('the squares set off from exactly the old code, so nothing jumps', function setsOff() {
  const change = planQrChange(diningRoom, garden)
  const startSquares = change.journeys.flatMap(function readStart(journey) {
    return journey.squares.map(function goBack({ x, y }) {
      return { x: x - journey.across, y: y - journey.down }
    })
  })

  const shownAtTheStart = [
    ...change.staying,
    ...startSquares,
    ...change.leaving,
  ]

  expect(nameSquares(shownAtTheStart)).toEqual(
    nameSquares(listDarkSquares(diningRoom)),
  )
})

test('most squares that change place travel instead of fading', function mostTravel() {
  const change = planQrChange(diningRoom, garden)
  const travellers = change.journeys.flatMap(function readSquares(journey) {
    return journey.squares
  })
  const newPlaces = travellers.length + change.arriving.length

  expect(travellers.length / newPlaces).toBeGreaterThan(0.6)
})

test('codes of another size fade, because their squares have another size', function fades() {
  const longCode = readQrModules('https://touchmade.dev/components/qr-code')
  const change = planQrChange(readQrModules('Hello'), longCode)

  expect(change.journeys).toEqual([])
  expect(change.arriving).toEqual(listDarkSquares(longCode))
})
