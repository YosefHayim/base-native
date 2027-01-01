import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'
import { catalogueEntries } from '../src/docs/catalogue/catalogue.ts'

// The styles of all pages together were 25 KB, in every page.
const MOST_KILOBYTES_OF_STYLES = 15
const STYLES_START = '<style id="react-native-stylesheet">'

let site: BuiltSite

async function measureStyles(address: string) {
  const page = await readFile(`${builtFolder}${address}.html`, 'utf8')
  const [, pageFromStyles] = page.split(STYLES_START)

  if (pageFromStyles == undefined) {
    throw new Error(`The page ${address} has no styles`)
  }

  const [styles = ''] = pageFromStyles.split('</style>')

  return gzipSync(styles).length / 1024
}

// Runs in the page. The size and the color of a text come from its styles.
function listLooksOfTitles() {
  const titles = document.querySelectorAll(
    '#docs-scroller #component-page :is(h1, h2, h3)',
  )

  return [...titles].map(function writeLook(title) {
    const { x, width, height } = title.getBoundingClientRect()
    const { color, fontSize } = getComputedStyle(title)

    return [title.textContent, x, width, height, color, fontSize].join(' | ')
  })
}

describe('the styles of a page', function describeStyles() {
  beforeAll(async function openSite() {
    site = await openBuiltSite()
  }, 60_000)

  afterAll(async function closeSite() {
    await site.close()
  })

  test('a page brings the styles of what it shows, not those of all pages', async function bringsItsOwn() {
    const heavyPages: string[] = []

    for (const { href } of catalogueEntries) {
      const kilobytes = await measureStyles(href)

      if (kilobytes > MOST_KILOBYTES_OF_STYLES) {
        heavyPages.push(`${href}: ${Math.round(kilobytes)} KB`)
      }
    }

    expect(heavyPages).toEqual([])
  }, 60_000)

  // The next page needs styles that the first one came without.
  test('a page looks the same when somebody opens it from another one', async function looksTheSame() {
    const page = await site.browser.newPage({
      viewport: { width: 390, height: 844 },
    })

    await page.goto(`${site.address}/components/slider`)
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })

    const looksOnItsOwn = await page.evaluate(listLooksOfTitles)

    await page.goto(`${site.address}/components/button`)
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })
    await page.evaluate(function pressLink() {
      const link = document.querySelector<HTMLAnchorElement>(
        'a[href="/components/slider"]',
      )

      if (link == null) {
        throw new Error('The page has no link to the slider')
      }

      link.click()
    })

    expect(looksOnItsOwn.length).toBeGreaterThan(5)
    await expect
      .poll(function listLooks() {
        return page.evaluate(listLooksOfTitles)
      })
      .toEqual(looksOnItsOwn)
    await page.close()
  }, 30_000)
})
