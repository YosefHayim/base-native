import { describe, expect, test } from 'vitest'

import { readCenterBetweenPages } from './tabs-marker-places'

const inbox = { left: 0, width: 40 }
const news = { left: 50, width: 60 }
const archive = { left: 120, width: 40 }

describe('the marker while pages are swiped', function describeSwipe() {
  test('halfway between two pages it is halfway between their tabs', function goesAlong() {
    const center = readCenterBetweenPages([inbox, news, archive], 0.5)

    expect(center).toBe(50)
  })

  test('from right to left it goes the other way', function goesLeft() {
    const center = readCenterBetweenPages([archive, news, inbox], 0.25)

    expect(center).toBe(125)
  })

  test('pulled past the last page it stays at the last tab', function staysAtEnd() {
    const center = readCenterBetweenPages([inbox, news, archive], 2.4)

    expect(center).toBe(140)
  })
})
