import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

const smallLaptop = { width: 1100, height: 900 }

// An awake part first stands as it was built, and changes right after.
const TIME_TO_DRAW = 300

let site: BuiltSite

// React leaves its marks on every element that it looks after.
function hasMarkOfReact(element: Element) {
  return Object.keys(element).some(function isMark(name) {
    return name.startsWith('__react')
  })
}

describe('a component on the one phone that somebody chose', function describeOnePhone() {
  beforeAll(async function openSite() {
    site = await openBuiltSite()
  }, 60_000)

  afterAll(async function closeSite() {
    await site.close()
  })

  // The awake page once drew seven columns, as on the window of a laptop, where
  // the built one had three. The last icon then stood further to the side.
  test.each(['iphone', 'android'])(
    'on the %s, the icons keep their columns while the page wakes up',
    async function keepsPlaces(chosenPhone) {
      const page = await site.browser.newPage({ viewport: smallLaptop })
      const scripts = Promise.withResolvers<void>()

      await page.addInitScript(function choosePhone(savedPhone) {
        localStorage.setItem('touchmade-phones', savedPhone)
      }, chosenPhone)
      await page.route('**/_expo/static/js/web/*', async function hold(route) {
        await scripts.promise
        await route.continue()
      })
      await page.goto(`${site.address}/components/icon`, {
        waitUntil: 'commit',
      })

      const lastIcon = page
        .locator('[data-testid=app-screen] button:visible')
        .last()

      await lastIcon.waitFor()

      const placeBefore = await lastIcon.boundingBox()

      scripts.resolve()
      await expect
        .poll(function isIconAwake() {
          return lastIcon.evaluate(hasMarkOfReact)
        })
        .toBe(true)
      await page.waitForTimeout(TIME_TO_DRAW)

      const placeAfter = await lastIcon.boundingBox()

      if (placeBefore == null || placeAfter == null) {
        throw new Error('The last icon cannot be seen')
      }

      // The phone is drawn smaller, so a place is never a whole number.
      expect(placeAfter.x).toBeCloseTo(placeBefore.x, 0)
      await page.close()
    },
    30_000,
  )
})
