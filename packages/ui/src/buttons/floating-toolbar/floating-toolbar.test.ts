import { describe, expect, test } from 'vitest'

import {
  countTools,
  createRestingToolbar,
  followScroll,
  isToolbarStill,
  moveToolbar,
  PILL_HEIGHT,
  readNextPlace,
  readRowWidthOf,
  readToolbarPicture,
  readToolCenter,
  type ScrollMemory,
  splitTools,
} from './floating-toolbar-places'

const groups = [
  { id: 'draw', tools: [{ id: 'pen' }, { id: 'marker' }, { id: 'eraser' }] },
  { id: 'history', tools: [{ id: 'undo' }, { id: 'redo' }] },
]
const moreTools = [{ id: 'ruler' }, { id: 'text' }]

function listIds(tools: readonly { id: string }[]) {
  return tools.map(function toId(tool) {
    return tool.id
  })
}

describe('tools that find no room', function describeSplit() {
  test('with enough room every tool stands in the row', function showsAll() {
    const { shownGroups, hiddenTools } = splitTools({
      groups,
      moreTools,
      roomWidth: 360,
    })

    expect(countTools(shownGroups)).toBe(5)
    expect(listIds(hiddenTools)).toEqual(['ruler', 'text'])
  })

  test('the last ones go behind "more", before those that are there already', function movesLastOnes() {
    const { shownGroups, hiddenTools } = splitTools({
      groups,
      moreTools,
      roomWidth: 250,
    })

    expect(readRowWidthOf(shownGroups, hiddenTools)).toBeLessThanOrEqual(250)
    expect(listIds(hiddenTools)).toEqual(['redo', 'ruler', 'text'])
  })

  test('"more" takes a place too, also where the app has nothing more', function countsMore() {
    const { shownGroups, hiddenTools } = splitTools({
      groups,
      moreTools: [],
      roomWidth: 235,
    })

    expect(countTools(shownGroups)).toBe(3)
    expect(shownGroups).toHaveLength(1)
    expect(listIds(hiddenTools)).toEqual(['undo', 'redo'])
  })
})

describe('folding together', function describeFold() {
  function foldAround(toolId: string | null) {
    const sizes = {
      rowWidth: readRowWidthOf(groups, moreTools),
      moreWidth: 304,
      moreHeight: 80,
      chosenCenter: readToolCenter({ groups, hiddenTools: moreTools, toolId }),
    }
    const pose = createRestingToolbar({ isFolded: true, isOpen: false })

    return { sizes, picture: readToolbarPicture(sizes, pose) }
  }

  test('it becomes a circle with the chosen tool in its middle', function keepsTool() {
    const { sizes, picture } = foldAround('undo')

    expect(picture.width).toBe(PILL_HEIGHT)
    expect(picture.height).toBe(PILL_HEIGHT)
    expect(picture.rowLeft + sizes.chosenCenter).toBe(PILL_HEIGHT / 2)
    expect(picture.otherToolsShare).toBe(0)
  })

  test('a tool chosen behind "more" stands in the last place', function borrowsPlace() {
    const center = readToolCenter({
      groups,
      hiddenTools: moreTools,
      toolId: 'text',
    })

    expect(center).toBe(readRowWidthOf(groups, moreTools) - 26)
  })

  test('folded, it shows nothing of what is behind "more"', function closesMore() {
    const pose = createRestingToolbar({ isFolded: true, isOpen: true })

    expect(pose.down.at).toBe(0)
  })
})

describe('the movement', function describeMovement() {
  const goal = { isFolded: false, isOpen: true }
  const sizes = {
    rowWidth: 200,
    moreWidth: 304,
    moreHeight: 152,
    chosenCenter: 26,
  }

  test('it opens to the side first and then runs up', function opensAcrossFirst() {
    let pose = createRestingToolbar({ isFolded: false, isOpen: false })
    let pictures = 0

    while (pictures < 5) {
      pose = moveToolbar({ pose, goal, strength: 'calm', seconds: 1 / 60 })
      pictures += 1
    }

    expect(pose.across.at).toBeGreaterThan(pose.down.at + 0.05)
  })

  test('it is still after less than a second', function settles() {
    let pose = createRestingToolbar({ isFolded: true, isOpen: false })
    let pictures = 0

    while (isToolbarStill(pose, goal) == false && pictures < 200) {
      pose = moveToolbar({ pose, goal, strength: 'calm', seconds: 1 / 60 })
      pictures += 1
    }

    expect(pictures).toBeLessThan(60)
    expect(readToolbarPicture(sizes, pose).height).toBeCloseTo(204, 0)
  })
})

describe('with the arrow keys', function describeKeys() {
  test('they walk along the tools and stop at both ends', function walks() {
    const row = { last: 4, isRightToLeft: false }

    expect(readNextPlace({ ...row, key: 'ArrowRight', place: 1 })).toBe(2)
    expect(readNextPlace({ ...row, key: 'ArrowRight', place: 4 })).toBe(4)
    expect(readNextPlace({ ...row, key: 'ArrowLeft', place: 0 })).toBe(0)
    expect(readNextPlace({ ...row, key: 'End', place: 0 })).toBe(4)
    expect(readNextPlace({ ...row, key: 'a', place: 3 })).toBe(3)
  })

  test('left is the next tool where reading starts at the right', function mirrors() {
    const row = { last: 4, isRightToLeft: true }

    expect(readNextPlace({ ...row, key: 'ArrowLeft', place: 1 })).toBe(2)
  })
})

describe('while the page scrolls', function describeScroll() {
  function scrollThrough(offsets: readonly number[]) {
    let memory: ScrollMemory = { offset: 0, turnedAt: 0, isFolded: false }

    for (const offset of offsets) {
      memory = followScroll(memory, offset)
    }

    return memory.isFolded
  }

  test('reading on folds it, and going back a little opens it', function folds() {
    expect(scrollThrough([10, 20, 40])).toBe(true)
    expect(scrollThrough([10, 200, 400, 390, 360])).toBe(false)
  })

  test('small shakes change nothing', function staysAsItIs() {
    expect(scrollThrough([10, 200, 195, 200, 190, 200])).toBe(true)
    expect(scrollThrough([10, 200, 100, 110, 100])).toBe(false)
  })

  test('at the top it is always open', function opensAtTop() {
    expect(scrollThrough([10, 30])).toBe(true)
    expect(scrollThrough([10, 30, 6])).toBe(false)
    expect(scrollThrough([10, 40, -20])).toBe(false)
  })
})
