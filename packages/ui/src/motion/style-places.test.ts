import type { ViewStyle } from 'react-native'
import { describe, expect, test } from 'vitest'

import { splitPlace } from './style-places'

const badgeLook: ViewStyle = { alignSelf: 'flex-start', borderRadius: 8 }
const restOfTheRow: ViewStyle = { flex: 1, height: 12 }

describe('the place of a part in its row', function describePlace() {
  test('the app asks for it, and the part fills it', function movesPlace() {
    const { place, look } = splitPlace(restOfTheRow, badgeLook)

    expect(place).toEqual({ alignSelf: 'flex-start', flex: 1, height: 12 })
    expect(look).toMatchObject({ borderRadius: 8, flexGrow: 1 })
  })

  // An iPhone gives a box that grows all the height that is free.
  test('a part that the app only centers is as high as what is in it', function staysLow() {
    const centered = splitPlace({ alignSelf: 'center' }, badgeLook)
    const wide = splitPlace({ width: '100%' }, badgeLook)

    expect(centered.look).not.toHaveProperty('flexGrow')
    expect(wide.look).not.toHaveProperty('flexGrow')
  })

  test('a badge in the middle keeps its smallest height and grows no further', function keepsSmallestHeight() {
    const ownLook: ViewStyle = { alignSelf: 'flex-start', minHeight: 22 }
    const { look } = splitPlace({ alignSelf: 'center' }, ownLook)

    expect(look).toMatchObject({ minHeight: 22 })
    expect(look).not.toHaveProperty('flexGrow')
  })

  test('a part fills a height that the app gives it', function fillsHeight() {
    const high = splitPlace({ alignSelf: 'center', height: 60 }, badgeLook)
    const stretched = splitPlace({ alignSelf: 'stretch' }, badgeLook)

    expect(high.look).toMatchObject({ flexGrow: 1 })
    expect(stretched.look).toMatchObject({ flexGrow: 1 })
  })

  test('without a wish from the app, a part stays where it was', function staysPut() {
    const appLook: ViewStyle = { width: 160, backgroundColor: 'beige' }

    expect(splitPlace(appLook, badgeLook)).toEqual({
      place: null,
      look: [badgeLook, appLook],
    })
    expect(splitPlace(null, badgeLook).place).toBeNull()
  })
})
