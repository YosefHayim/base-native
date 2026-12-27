import { describe, expect, test } from 'vitest'

import { placeButtonNote } from './button-note-place'

function standsBesideTheButton() {
  const place = placeButtonNote({
    noteWidth: 100,
    buttonWidth: 150,
    roomAtStart: 0,
    roomAtEnd: 120,
  })

  expect(place).toEqual({ side: 'beside', shift: 158 })
}

function goesBelowWithoutRoom() {
  const place = placeButtonNote({
    noteWidth: 100,
    buttonWidth: 340,
    roomAtStart: 0,
    roomAtEnd: 10,
  })

  expect(place).toEqual({ side: 'below', shift: 0 })
}

function staysOnTheScreen() {
  const place = placeButtonNote({
    noteWidth: 200,
    buttonWidth: 40,
    roomAtStart: 250,
    roomAtEnd: 0,
  })

  expect(place).toEqual({ side: 'below', shift: -160 })
}

describe('the note of a button', function describeNote() {
  test('stands beside the button where there is room', standsBesideTheButton)
  test('goes below a button as wide as the screen', goesBelowWithoutRoom)
  test('never leaves the screen at the end', staysOnTheScreen)
})
