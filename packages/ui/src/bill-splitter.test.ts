import { describe, expect, test } from 'vitest'

import {
  pickShownWords,
  placeFlags,
  placeSegments,
  readInitials,
} from './bill-splitter-places'
import {
  fitShares,
  isSplitEvenly,
  moveBorder,
  readDraggedShare,
  readKeyedShare,
  splitByWeight,
  splitEvenly,
  sumOf,
  writeSharesById,
} from './bill-splitter-shares'

const dinner = [5240, 4480, 4820, 4100]

function losesNoCent() {
  expect(splitEvenly(10000, 3)).toEqual([3334, 3333, 3333])
  expect(splitEvenly(18641, 4)).toEqual([4661, 4660, 4660, 4660])
  expect(isSplitEvenly(splitEvenly(10001, 7))).toBe(true)
  expect(isSplitEvenly(dinner)).toBe(false)
}

function givesLeftCentsToTheLargestRemainders() {
  expect(splitByWeight(100, [1, 1, 4])).toEqual([17, 17, 66])
  expect(splitByWeight(10, [15, 15, 70])).toEqual([2, 1, 7])
  expect(splitByWeight(101, [198, 1, 1])).toEqual([100, 1, 0])
}

function keepsProportionsForAnotherTotal() {
  const diners = [{ id: 'you' }, { id: 'ines' }, { id: 'tomas' }, { id: 'jo' }]
  const withTip = fitShares(writeSharesById(dinner, diners), 20504, diners)

  expect(withTip).toEqual([5764, 4928, 5302, 4510])
  expect(sumOf(withTip)).toBe(20504)
}

function keepsAmountsWithTheirPeople() {
  const noa = { id: 'noa' }
  const ben = { id: 'ben' }
  const ida = { id: 'ida' }
  const shares = { noa: 600, ben: 200, ida: 100 }

  expect(fitShares(shares, 900, [ida, noa, ben])).toEqual([100, 600, 200])
  expect(fitShares(shares, 900, [noa, { id: 'kim' }, ben, ida])).toEqual([
    600, 0, 200, 100,
  ])
  expect(fitShares(shares, 900, [ben, ida])).toEqual([600, 300])
  expect(fitShares({ noa: 900 }, 900, [ben, ida])).toEqual([450, 450])
  expect(fitShares(undefined, 900, [noa, ben, ida])).toEqual([300, 300, 300])
}

function changesOnlyTheTwoNeighbours() {
  const moved = moveBorder({
    shares: dinner,
    borderIndex: 1,
    wantedShare: 5030,
    step: 50,
  })

  expect(moved).toEqual([5240, 5050, 4250, 4100])
}

function stopsWhenAPersonPaysNothing() {
  const border = { shares: dinner, borderIndex: 0, step: 50 }

  expect(moveBorder({ ...border, wantedShare: -300 })).toEqual([
    0, 9720, 4820, 4100,
  ])
  expect(moveBorder({ ...border, wantedShare: 9720 })).toEqual([
    9720, 0, 4820, 4100,
  ])
  expect(moveBorder({ ...border, step: 700, wantedShare: 9719 })).toEqual([
    9720, 0, 4820, 4100,
  ])
}

function followsTheFinger() {
  const drag = { startShare: 5000, movedX: 10, centsPerPixel: 80 }

  expect(readDraggedShare({ ...drag, direction: 'ltr' })).toBe(5800)
  expect(readDraggedShare({ ...drag, direction: 'rtl' })).toBe(4200)
}

function movesByKeys() {
  const border = {
    share: 5000,
    pairTotal: 9000,
    step: 50,
    direction: 'ltr',
  } as const

  expect(readKeyedShare({ ...border, key: 'ArrowRight' })).toBe(5050)
  expect(readKeyedShare({ ...border, key: 'ArrowLeft' })).toBe(4950)
  expect(
    readKeyedShare({ ...border, key: 'ArrowRight', direction: 'rtl' }),
  ).toBe(4950)
  expect(readKeyedShare({ ...border, key: 'PageUp' })).toBe(5500)
  expect(readKeyedShare({ ...border, key: 'Home' })).toBe(0)
  expect(readKeyedShare({ ...border, key: 'End' })).toBe(9000)
  expect(readKeyedShare({ ...border, key: 'Tab' })).toBeNull()
}

function keepsASliverForNothing() {
  const places = placeSegments([500, 0, 500], 248)

  expect(places).toEqual([
    { start: 0, width: 108 },
    { start: 120, width: 8 },
    { start: 140, width: 108 },
  ])
}

function movesWordsOutOfNarrowSegments() {
  const words = { name: 'Tomás', initials: 'TA', amount: '48.20' }

  expect(pickShownWords(words, 80)).toEqual({
    name: 'Tomás',
    amount: '48.20',
    flag: null,
  })
  expect(pickShownWords(words, 40)).toEqual({
    name: 'TA',
    amount: null,
    flag: '48.20',
  })
  expect(pickShownWords(words, 8)).toEqual({
    name: null,
    amount: null,
    flag: 'TA 48.20',
  })
}

function writeFlag(segmentMiddle: number) {
  return {
    personId: `person-${segmentMiddle}`,
    words: 'TA 0.00',
    initials: 'TA',
    segmentMiddle,
  }
}

function keepsFlagsApartInTheMiddle() {
  const [first, second] = placeFlags([writeFlag(100), writeFlag(110)], 300)

  expect([first?.start, second?.start]).toEqual([75.5, 132.5])
}

function keepsFlagsOnTheBar() {
  const flags = [writeFlag(274), writeFlag(284), writeFlag(294)]

  const [first, second, third] = placeFlags(flags, 300)

  expect([first?.start, second?.start, third?.start]).toEqual([137, 194, 251])
  expect(third?.width).toBe(49)

  const crowdedFlags = placeFlags(flags, 100)
  const crowdedWords = crowdedFlags.map(function readWords(flag) {
    return flag.words
  })

  expect(crowdedWords).toEqual(['TA', 'TA', 'TA'])
}

function takesTheFirstTwoLetters() {
  expect(readInitials('Anna Berg')).toBe('AB')
  expect(readInitials('inês')).toBe('I')
}

describe('the money of a shared bill', function describeMoney() {
  test('an equal split loses no cent and differs by one at most', losesNoCent)
  test(
    'cents that are left go to those who lost most by rounding',
    givesLeftCentsToTheLargestRemainders,
  )
  test(
    'shares keep their proportions when the total changes',
    keepsProportionsForAnotherTotal,
  )
  test(
    'amounts stay with their people when somebody moves, comes or leaves',
    keepsAmountsWithTheirPeople,
  )
  test(
    'a border changes the two people beside it and nobody else',
    changesOnlyTheTwoNeighbours,
  )
  test(
    'nobody pays less than nothing or more than the two together',
    stopsWhenAPersonPaysNothing,
  )
  test('a border follows the finger, also right to left', followsTheFinger)
  test('a border moves by keys, also right to left', movesByKeys)
})

describe('the drawing of a shared bill', function describeDrawing() {
  test('a person who pays nothing keeps a sliver', keepsASliverForNothing)
  test(
    'words that do not fit in a segment go into a flag above it',
    movesWordsOutOfNarrowSegments,
  )
  test('two flags never touch', keepsFlagsApartInTheMiddle)
  test(
    'flags never leave the bar, and get shorter when it is crowded',
    keepsFlagsOnTheBar,
  )
  test('initials come from the first two words', takesTheFirstTwoLetters)
})
