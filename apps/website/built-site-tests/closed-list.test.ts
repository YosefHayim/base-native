import type { Page, Route } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

const WIDE_WINDOW = { width: 1440, height: 900 }
// Two page loads and a press take longer than usual on GitHub.
const SLOW_PAGES = { timeout: 30_000 }

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openWidePage(path: string) {
  const page = await site.browser.newPage({ viewport: WIDE_WINDOW })

  await page.goto(`${site.address}${path}`)

  return page
}

// A page of somebody who closed the list on an earlier visit.
async function openPageWithClosedList() {
  const page = await site.browser.newPage({ viewport: WIDE_WINDOW })

  await page.addInitScript(function closeBeforehand() {
    localStorage.setItem('touchmade-list', 'closed')
  })

  return page
}

function holdBack(route: Route) {
  return route.abort()
}

// What a browser has drawn while the rest of a slow page is still on its way:
// everything before the footer.
async function sendFirstPartOnly(route: Route) {
  const wholePage = await route.fetch()
  const html = await wholePage.text()
  const footerStart = html.indexOf('id="docs-footer"')
  const firstPartEnd = html.lastIndexOf('<', footerStart)

  await route.fulfill({
    response: wholePage,
    body: html.slice(0, firstPartEnd),
  })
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

// Where each part of the page that has arrived starts, beside the list.
function readStarts(page: Page) {
  return page.evaluate(function readParts() {
    const parts = [
      ...document.querySelectorAll(
        '#docs-page, #stage-inner, #component-content, #section-bar',
      ),
    ]

    return parts.map(function readStart(part) {
      return getComputedStyle(part).paddingInlineStart
    })
  })
}

function readStoredChoice(page: Page) {
  return page.evaluate(function readChoice() {
    return localStorage.getItem('touchmade-list')
  })
}

function readFocusedId(page: Page) {
  return page.evaluate(function readId() {
    return document.activeElement?.id
  })
}

// Closes the list with its button. A press on a page that still wakes up is
// done a moment later, so this waits until the keyboard has moved on.
async function closeByButton(page: Page) {
  await page.locator('#docs-list-close').click()

  await expect
    .poll(function readFocus() {
      return readFocusedId(page)
    })
    .toBe('docs-list-open')
}

function describeClosedList() {
  beforeAll(openSite)
  afterAll(closeSite)

  test(
    'a closed list stays closed on the next page',
    SLOW_PAGES,
    async function staysClosed() {
      const page = await openWidePage('/why')

      await closeByButton(page)
      await page.goto(`${site.address}/getting-started`)

      await expect
        .poll(function readNextPage() {
          return readListStyle(page)
        })
        .toEqual({ visibility: 'hidden', wordsStart: '72px' })

      // Nothing may lie over the button that brings the list back.
      await page.locator('#docs-list-open').click()

      expect(await readStoredChoice(page)).toBe('open')

      await page.close()
    },
  )

  test(
    'a closed list is closed before any script of the page arrived',
    SLOW_PAGES,
    async function drawsClosed() {
      const page = await openPageWithClosedList()

      await page.route('**/*.js', holdBack)
      await page.goto(`${site.address}/why`)

      expect(await readListStyle(page)).toEqual({
        visibility: 'hidden',
        wordsStart: '72px',
      })

      await page.close()
    },
  )

  test.each(['/why', '/components/button'])(
    'nothing moves sideways while %s loads slowly with a closed list',
    SLOW_PAGES,
    async function keepsItsPlace(path) {
      const page = await openPageWithClosedList()

      await page.route('**/*.js', holdBack)
      await page.route(`**${path}`, sendFirstPartOnly)
      await page.goto(`${site.address}${path}`)

      const starts = await readStarts(page)

      expect(starts.length).toBeGreaterThan(0)
      expect(new Set(starts)).toEqual(new Set(['72px']))

      await page.close()
    },
  )

  test(
    'only the plain key [ closes the list, not the one that goes back',
    SLOW_PAGES,
    async function needsPlainKey() {
      const page = await openWidePage('/why')

      await closeByButton(page)
      await page.keyboard.press('[')

      expect(await readStoredChoice(page)).toBe('open')

      await page.keyboard.press('Meta+[')

      expect(await readStoredChoice(page)).toBe('open')

      await page.keyboard.press('Control+[')

      expect(await readStoredChoice(page)).toBe('open')

      await page.close()
    },
  )

  test(
    'the key / searches the list right after it was closed',
    SLOW_PAGES,
    async function searchesAfterClosing() {
      const page = await openWidePage('/why')

      await closeByButton(page)
      await page.keyboard.press('/')

      await expect
        .poll(function readFocus() {
          return readFocusedId(page)
        })
        .toBe('docs-list-filter')

      await page.close()
    },
  )

  test(
    'the key / on a page without a list leaves the list closed',
    SLOW_PAGES,
    async function keepsChoice() {
      const page = await openPageWithClosedList()

      // The key is heard only once the scripts of the page arrived.
      await page.goto(`${site.address}/pricing`, { waitUntil: 'networkidle' })
      await page.keyboard.press('/')

      expect(await readStoredChoice(page)).toBe('closed')

      await page.close()
    },
  )
}

describe('the list of components', describeClosedList)
