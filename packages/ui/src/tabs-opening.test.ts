import { describe, expect, test } from 'vitest'

import {
  pickOutline,
  pickRoundCorners,
  placeInList,
  readFeet,
} from './tabs-opening'

const column = { width: 120, height: 200 }

describe('the open tab', function describeOpenTab() {
  test('has a foot on both sides', function hasTwoFeet() {
    const feet = readFeet({ start: 100, end: 180, corner: 6, listLength: 300 })

    expect(feet).toEqual({ before: 6, after: 6 })
  })

  test('at the end of the list its foot never leaves the list', function staysInside() {
    const feet = readFeet({ start: 216, end: 296, corner: 6, listLength: 300 })

    expect(feet).toEqual({ before: 6, after: 4 })
  })

  test('pulled past the start of the list it has no foot there', function hasNoFoot() {
    const feet = readFeet({ start: -3, end: 77, corner: 6, listLength: 300 })

    expect(feet.before).toBe(0)
  })

  test('has no line towards its page, whichever side that is', function opensToThePage() {
    expect(pickOutline('below', 1.5).tab).not.toHaveProperty(
      'borderBottomWidth',
    )
    expect(pickOutline('right', 1.5).tab).not.toHaveProperty('borderRightWidth')
    expect(pickOutline('left', 1.5).tab).not.toHaveProperty('borderLeftWidth')
  })

  test('is round only away from its page', function isRoundAway() {
    expect(pickRoundCorners('left', 6).tab).toEqual({
      borderTopRightRadius: 6,
      borderBottomRightRadius: 6,
    })
  })
})

describe('the marker beside the page', function describeMarker() {
  const underline = { start: 40, length: 36, depth: 118, thickness: 2 }

  test('stands on the right, and on the left when reading starts at the right', function changesSide() {
    expect(placeInList(underline, column, 'right').left).toBe(118)
    expect(placeInList(underline, column, 'left').left).toBe(0)
  })
})
