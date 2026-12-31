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

  test('without a wish from the app, a part stays where it was', function staysPut() {
    const appLook: ViewStyle = { width: 160, backgroundColor: 'beige' }

    expect(splitPlace(appLook, badgeLook)).toEqual({
      place: null,
      look: [badgeLook, appLook],
    })
    expect(splitPlace(null, badgeLook).place).toBeNull()
  })
})
