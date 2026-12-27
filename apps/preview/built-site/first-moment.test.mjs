import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function readGroundColor(element) {
  return getComputedStyle(element).backgroundColor
}

function describeFirstMoment() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('a component on its stage has its colors before the page wakes up', async function hasColorsEarly() {
    const page = await site.browser.newPage()

    await page.route('**/*.js', function neverArrives(route) {
      return route.abort()
    })
    await page.goto(`${site.address}/components/button`)

    const stage = page.locator('#stage-object')
    const redButton = stage.getByRole('button', { name: 'Delete album' })

    expect(await redButton.evaluate(readGroundColor)).toBe('rgb(220, 38, 38)')
  }, 30000)
}

describe('the first moment of a built page', describeFirstMoment)
