import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

interface KeyboardStop {
  name: string
  place: 'seen' | 'covered' | 'stage'
}

const PHONE = '[role=region][aria-label="Your app on a phone"]'
const NARROWEST_PHONE = 320
const MOST_STOPS = 150

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openDesignPage(width: number) {
  const page = await site.browser.newPage({ viewport: { width, height: 844 } })

  await page.goto(`${site.address}/design`)
  await page.getByRole('button', { name: 'Show Card on the phone' }).waitFor()

  return page
}

// Runs in the page. Whatever lies over the focused element answers for its place.
function readKeyboardStop(): KeyboardStop {
  const focused = document.activeElement
  const stage = document.querySelector('#design-result')

  if (focused == null || stage == null) {
    throw new Error('The page has no stage, or nothing has the focus')
  }

  const name = focused.getAttribute('aria-label') ?? focused.textContent ?? ''

  if (stage.contains(focused)) {
    return { name, place: 'stage' }
  }

  const { left, top, width, height } = focused.getBoundingClientRect()

  // The words for a screen reader stand in one pixel, and that hides nothing.
  function isSeenAt(pixelsFromTop: number) {
    const [topmost] = document
      .elementsFromPoint(left + width / 2, top + pixelsFromTop)
      .filter(function canHide(element) {
        return element.getBoundingClientRect().width > 1
      })

    return topmost != null && focused?.contains(topmost) == true
  }

  if (isSeenAt(4) && isSeenAt(height / 2)) {
    return { name, place: 'seen' }
  }

  return { name, place: 'covered' }
}

async function walkBackToStage(page: Page) {
  const stops: KeyboardStop[] = []

  while (stops.length < MOST_STOPS) {
    await page.keyboard.press('Shift+Tab')

    const stop = await page.evaluate(readKeyboardStop)

    if (stop.place == 'stage') {
      return stops
    }

    stops.push(stop)
  }

  throw new Error('The keys never came back to the stage')
}

function isCovered({ place }: KeyboardStop) {
  return place == 'covered'
}

describe('the Design page on a phone', function describeDesignOnPhone() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('the app stays in view down to the shelf', async function staysInView() {
    const page = await openDesignPage(390)

    await page
      .getByRole('button', { name: 'Show Card on the phone' })
      .scrollIntoViewIfNeeded()

    const phone = await page.locator(PHONE).boundingBox()

    expect(phone?.y).toBeGreaterThanOrEqual(0)
    expect(phone?.y).toBeLessThan(400)
    await page.close()
  }, 60000)

  test.each(['Look', 'Movement', 'Components', 'Screens'])(
    'walking backwards with the keys, nothing under %s is behind the stage',
    async function staysReachable(tabName) {
      const page = await openDesignPage(390)

      await page.getByRole('tab', { name: tabName, exact: true }).click()
      await page.getByRole('contentinfo').getByRole('link').first().focus()

      const stops = await walkBackToStage(page)

      expect(stops.length).toBeGreaterThan(20)
      expect(stops.filter(isCovered)).toEqual([])
      await page.close()
    },
    60000,
  )

  test('Reset can be pressed on the narrowest phone', async function showsReset() {
    const page = await openDesignPage(NARROWEST_PHONE)
    const corners = page.getByRole('radiogroup', { name: 'Corners' })

    await corners.getByRole('radio', { name: 'Round' }).click()

    const reset = page.getByRole('button', { name: 'Reset', exact: true })
    const place = await reset.boundingBox()

    if (place == null) {
      throw new Error('Reset is not on the page')
    }

    expect(place.x + place.width).toBeLessThanOrEqual(NARROWEST_PHONE)

    await reset.click()
    await corners.getByRole('radio', { name: 'Soft', checked: true }).waitFor()
    await page.close()
  }, 60000)
})
