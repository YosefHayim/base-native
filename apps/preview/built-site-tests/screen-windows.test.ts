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

// How much of the screen in the window can't be seen without scrolling.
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
      hiddenHeight: Math.max(...hiddenHeights),
    }
  })
}

async function isWholeOrAsTallAsAllowed(browser: Browser, name: string) {
  const page = await browser.newPage({
    viewport: { width: 1190, height: 770 },
  })

  await page.goto(`${site.address}/components/${name}?device=web`)
  await page.locator('[data-testid=app-screen] *').first().waitFor()

  await expect
    .poll(async function readWhatIsLeft() {
      const { screenHeight, hiddenHeight } = await measureScreen(page)

      return hiddenHeight <= 1 || screenHeight == TALLEST_SCREEN
    })
    .toBe(true)

  await page.close()
}

function describeScreenWindows() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(screenNames)(
    '%s can be seen whole in the desktop view, or is longer than the tallest window',
    { timeout: PAGE_MILLISECONDS },
    async function showsWholeScreen(name) {
      await isWholeOrAsTallAsAllowed(site.browser, name)
    },
  )
}

describe('the window of a browser on the stage', describeScreenWindows)
