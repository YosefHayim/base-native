import { expect, test } from 'vitest'

import { readStoryTopRoom } from './use-viewer-room'

test('a story that fills the screen keeps its buttons below the clock', function staysBelow() {
  expect(readStoryTopRoom(true, 54)).toBe(54)
})

test('a framed story or a free card gets no extra room', function needsNone() {
  expect(readStoryTopRoom(false, 54)).toBe(0)
})
