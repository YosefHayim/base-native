import { describe, expect, test } from 'vitest'

import { componentGroups } from '@/docs/catalogue/component-groups'
import { groupPreviews } from './group-previews'
import { pickOpenWait, placePanel } from './menu-pointer'

describe('the menus of the header', function describeMenus() {
  test('passing over a word does not open it at once', function waitsFirst() {
    const wait = pickOpenWait({
      isPanelOpen: false,
      movedSideways: 8,
      movedDown: 0,
    })

    expect(wait).toBeGreaterThanOrEqual(100)
  })

  test('on the way down into the open panel, the next word waits longer', function forgives() {
    const sideways = { isPanelOpen: true, movedSideways: 8, movedDown: 0 }
    const diagonal = { isPanelOpen: true, movedSideways: 8, movedDown: 5 }

    expect(pickOpenWait(diagonal)).toBeGreaterThan(pickOpenWait(sideways) * 3)
  })

  test('a panel stands in the middle below its word', function standsBelow() {
    const place = placePanel({
      wordStart: 600,
      wordWidth: 100,
      panelWidth: 640,
      windowWidth: 1440,
    })

    expect(place).toEqual({ left: 330, width: 640 })
  })

  test.each([
    { wordStart: 20, windowWidth: 960 },
    { wordStart: 900, windowWidth: 960 },
    { wordStart: 300, windowWidth: 700 },
  ])(
    'a panel stays inside a window of $windowWidth from a word at $wordStart',
    function staysInside({ wordStart, windowWidth }) {
      const { left, width } = placePanel({
        wordStart,
        wordWidth: 60,
        panelWidth: 900,
        windowWidth,
      })

      expect(left).toBeGreaterThanOrEqual(16)
      expect(left + width).toBeLessThanOrEqual(windowWidth - 16)
    },
  )

  test('every group shows a component of its own', function showsOwn() {
    for (const group of componentGroups) {
      const preview = groupPreviews[group.id]
      const groupHrefs = group.components.map(function readHref({ href }) {
        return href
      })

      expect(groupHrefs).toContain(preview?.href)
    }
  })
})
