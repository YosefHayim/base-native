import { readdirSync } from 'node:fs'

import type { Browser, Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import { TALLEST_SCREEN } from '../src/docs/component-page/stage/screen-height.ts'

const PAGE_MILLISECONDS = 60_000

// Every page of a whole screen. The guide to a first screen isn't one.
const screenNames = readdirSync(new URL('../src/copy', import.meta.url))
  .filter(function isScreenWords(fileName) {
    return fileName.endsWith('-screen.json') && fileName != 'first-screen.json'
  })
  .map(function readName(fileName) {
    return fileName.replace('.json', '')
  })

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// The size of the screen in the window, and of what it has to show.
function measureScreen(page: Page) {
  return page.evaluate(function readScreen() {
    const screen = document.querySelector('[data-testid=app-screen]')

    if (screen == null) {
      throw new Error('There is no window with a screen')
    }

    const parts = [...screen.querySelectorAll('*')]
    const mainScrollers = parts.filter(function isMainScroller(part) {
      const { overflowY } = getComputedStyle(part)
      const canScroll = overflowY == 'auto' || overflowY == 'scroll'

      // A walk keeps the screens underneath, and marks them as out of reach.
      const isCovered = part.closest('[inert]') != null

      return (
        canScroll && !isCovered && part.clientHeight > screen.clientHeight / 2
      )
    })

    const hiddenHeights = [screen, ...mainScrollers].map(
      function readHiddenHeight(part) {
        return part.scrollHeight - part.clientHeight
      },
    )

    return {
      screenHeight: screen.clientHeight,
      partCount: parts.length,
      hiddenHeight: Math.max(...hiddenHeights),
    }
  })
}

// A screen brings its parts, and the window grows, after the first drawing.
async function waitUntilSettled(page: Page) {
  let earlierSize = ''

  await expect
    .poll(
      async function hasStoppedChanging() {
        const size = await measureScreen(page)
        const currentSize = JSON.stringify(size)
        const isSame = currentSize == earlierSize

        earlierSize = currentSize

        return isSame
      },
      { interval: 700, timeout: 20_000 },
    )
    .toBe(true)
}

// Scrolls as far down as a person can, then names each word and control that
// is still under the bottom of the window.
function readUnreachableWords(page: Page) {
  return page.evaluate(function scrollAndRead() {
    const screen = document.querySelector('[data-testid=app-screen]')

    if (screen == null) {
      throw new Error('There is no window with a screen')
    }

    const parts = [...screen.querySelectorAll<HTMLElement>('*')]

    for (const part of parts) {
      const { overflowY } = getComputedStyle(part)

      if (overflowY == 'auto' || overflowY == 'scroll') {
        part.scrollTop = part.scrollHeight
      }
    }

    const screenPlace = screen.getBoundingClientRect()

    const unreachableParts = parts.filter(function isUnreachable(part) {
      const hasWords = [...part.childNodes].some(function isWord(child) {
        return child.nodeType == Node.TEXT_NODE && child.textContent != ''
      })
      const isControl = part.matches('input, textarea, button, [role=button]')

      // A walk keeps the screens underneath, and marks them as out of reach.
      if ((!hasWords && !isControl) || part.closest('[inert]') != null) {
        return false
      }

      const place = part.getBoundingClientRect()
      const isShown = part.checkVisibility({
        opacityProperty: true,
        visibilityProperty: true,
      })
      // A page of a carousel waits at the side.
      const isBeside =
        place.right <= screenPlace.left || place.left >= screenPlace.right

      return isShown && !isBeside && place.bottom > screenPlace.bottom + 1
    })

    return unreachableParts.map(function readWords(part) {
      return part.textContent.slice(0, 40)
    })
  })
}

async function expectEverythingInReach(browser: Browser, name: string) {
  const page = await browser.newPage({
    viewport: { width: 1190, height: 770 },
  })

  await page.goto(`${site.address}/components/${name}?device=web`)
  await page.locator('[data-testid=app-screen] *').first().waitFor()
  await waitUntilSettled(page)

  const { screenHeight, hiddenHeight } = await measureScreen(page)

  // Only a screen longer than the tallest window has to be scrolled.
  expect(hiddenHeight <= 1 || screenHeight >= TALLEST_SCREEN - 1).toBe(true)

  const unreachableWords = await readUnreachableWords(page)

  expect(unreachableWords).toEqual([])

  await page.close()
}

function describeScreenWindows() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(screenNames)(
    '%s can be read to its end in the desktop view',
    { timeout: PAGE_MILLISECONDS },
    async function showsWholeScreen(name) {
      await expectEverythingInReach(site.browser, name)
    },
  )
}

describe('the window of a browser on the stage', describeScreenWindows)
