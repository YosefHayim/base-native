import { describe, expect, test } from 'vitest'

import {
  keepProgressInRange,
  type LivePillLayout,
  readPillHeight,
  readPillWidth,
  readWordsRoom,
} from './live-pill-size'

const uploadParts = {
  startWidth: 36,
  titleWidth: 70,
  descriptionWidth: 40,
  endWidth: 40,
}

function describeSize(layout: LivePillLayout, isOpen: boolean) {
  return {
    layout,
    isOpen,
    cardWidth: 340,
    closedHeight: 40,
    headerHeight: 60,
    detailsHeight: 180,
    wordsGap: 7,
    plainEdge: 16,
  }
}

describe('the size of the pill', function describePillSize() {
  test('at rest it is as wide as its mark and its title', function rests() {
    const size = describeSize('resting', false)

    expect(readPillWidth(uploadParts, size)).toBe(36 + 70 + 16)
  })

  test('compact it also makes room for the second words and the ring', function makesRoom() {
    const size = describeSize('compact', false)

    expect(readPillWidth(uploadParts, size)).toBe(36 + 70 + 7 + 40 + 40)
  })

  test('without second words it keeps no gap for them', function keepsNoGap() {
    const size = describeSize('compact', false)
    const parts = { ...uploadParts, descriptionWidth: 0 }

    expect(readPillWidth(parts, size)).toBe(36 + 70 + 40)
  })

  test('long words never make it wider than its place', function staysInPlace() {
    const parts = { ...uploadParts, titleWidth: 900 }

    expect(readPillWidth(parts, describeSize('resting', false))).toBe(340)
    expect(readPillWidth(parts, describeSize('compact', false))).toBe(340)
  })

  test('open it is as wide as the card, whatever it says', function fillsCard() {
    expect(readPillWidth(uploadParts, describeSize('resting', true))).toBe(340)
  })

  test('open it is as high as its header and its details', function growsDown() {
    expect(readPillHeight(describeSize('compact', false))).toBe(40)
    expect(readPillHeight(describeSize('compact', true))).toBe(60 + 180)
  })
})

describe('the words of the pill', function describeWords() {
  test('they get what the mark and the ring leave free', function getsRest() {
    const room = readWordsRoom({ cardWidth: 340, startWidth: 36, endWidth: 40 })

    expect(room).toBe(264)
  })

  test('in a tiny place their room is empty, never below', function staysZero() {
    const room = readWordsRoom({ cardWidth: 50, startWidth: 36, endWidth: 40 })

    expect(room).toBe(0)
  })
})

describe('the progress ring', function describeRing() {
  test('it is never less than empty or more than full', function staysInRange() {
    expect(keepProgressInRange(-0.4)).toBe(0)
    expect(keepProgressInRange(0.4)).toBe(0.4)
    expect(keepProgressInRange(7)).toBe(1)
  })
})
