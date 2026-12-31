import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

const WIDE_WINDOW = { width: 1440, height: 900 }

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function readListStyle(page: Page) {
  return page.evaluate(function readStyle() {
    const list = document.getElementById('docs-list')
    const words = document.getElementById('docs-page')

    if (list == null || words == null) {
      throw new Error('The page has no list beside its words')
    }

    return {
      visibility: getComputedStyle(list).visibility,
      wordsStart: getComputedStyle(words).paddingInlineStart,
    }
  })
}

function describeClosedList() {
  beforeAll(openSite)
  afterAll(closeSite)

  // Two page loads and a press take longer than usual on GitHub.
  const slowPages = { timeout: 30_000 }

  test(
    'a closed list stays closed on the next page',
    slowPages,
    async function staysClosed() {
      const page = await site.browser.newPage({ viewport: WIDE_WINDOW })

      await page.goto(`${site.address}/why`)
      await page.locator('#docs-list-close').click()
      await page.goto(`${site.address}/getting-started`)

      await expect
        .poll(function readNextPage() {
          return readListStyle(page)
        })
        .toEqual({ visibility: 'hidden', wordsStart: '72px' })

      await page.close()
    },
  )

  test(
    'a closed list is closed before any script of the page arrived',
    slowPages,
    async function drawsClosed() {
      const page = await site.browser.newPage({ viewport: WIDE_WINDOW })

      await page.addInitScript(function closeBeforehand() {
        localStorage.setItem('touchmade-list', 'closed')
      })
      await page.route('**/*.js', function holdBack(route) {
        return route.abort()
      })
      await page.goto(`${site.address}/why`)

      expect(await readListStyle(page)).toEqual({
        visibility: 'hidden',
        wordsStart: '72px',
      })

      await page.close()
    },
  )
}

describe('the list of components', describeClosedList)
