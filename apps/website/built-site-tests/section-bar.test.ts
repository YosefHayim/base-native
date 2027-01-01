import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

const PHONE_WIDTH = 390

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function describeSectionBar() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('the bar on a phone shows the name of the section a reader is in', async function showsCurrentName() {
    const page = await site.browser.newPage({
      viewport: { width: PHONE_WIDTH, height: 844 },
    })

    await page.goto(`${site.address}/components/date-picker`)

    const names = page.locator('#section-links a')
    const lastName = names.last()

    await lastName.waitFor({ state: 'attached' })

    async function readRightEdge() {
      const place = await lastName.boundingBox()

      if (place == null) {
        throw new Error('The last name of the bar cannot be seen')
      }

      return place.x + place.width
    }

    expect(await readRightEdge()).toBeGreaterThan(PHONE_WIDTH)

    // The bar wakes up after the component. Its first line is drawn then.
    await page.locator('#section-marker').waitFor()

    // The number keys lead to the sections.
    const lastKey = await lastName.getAttribute('aria-keyshortcuts')

    if (lastKey == null) {
      throw new Error('The last section has no number key')
    }

    await page.keyboard.press(lastKey)
    await expect
      .poll(function readCurrent() {
        return lastName.getAttribute('aria-current')
      })
      .toBe('true')

    await expect
      .poll(readRightEdge, { timeout: 3000 })
      .toBeLessThanOrEqual(PHONE_WIDTH)

    await page.close()
  })
}

describe('section bar', describeSectionBar)
