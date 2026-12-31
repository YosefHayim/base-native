import type { Browser, Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import {
  DESKTOP_WINDOW,
  measureWindowHeight,
  screenNames,
  WRITE_COMMAND,
  waitForScreen,
} from '../scripts/screen-window.ts'
import screenHeights from '../src/docs/component-page/stage/screen-heights.json'

const PAGE_MILLISECONDS = 60_000
// A desktop window in which the lines of a screen wrap sooner.
const NARROW_DESKTOP_WINDOW = { width: 1000, height: 770 }
// Another computer draws letters a little differently, by less than one line.
const OTHER_COMPUTER_PIXELS = 24

const writtenHeights: Readonly<Partial<Record<string, number>>> =
  screenHeights.heights

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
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

// Notes each height that the screen in the window is drawn with, frame by frame.
function noteHeights() {
  const heights: number[] = []

  function noteFrame() {
    const screen = document.querySelector('[data-testid=app-screen]')
    // The built page draws a phone first. Only the window of a browser counts.
    const isInWindow = document.querySelector('[data-testid=tab-sign]') != null

    if (isInWindow && screen != null && screen.clientHeight != heights.at(-1)) {
      heights.push(screen.clientHeight)
    }

    requestAnimationFrame(noteFrame)
  }

  requestAnimationFrame(noteFrame)
  Object.assign(window, { drawnHeights: heights })
}

function readHeights(page: Page) {
  return page.evaluate<number[]>('window.drawnHeights')
}

async function expectWrittenWindow(browser: Browser, name: string) {
  const writtenHeight = writtenHeights[name]

  expect(
    writtenHeight,
    `${name} has no height yet. Run: ${WRITE_COMMAND}`,
  ).toBeDefined()

  const page = await browser.newPage({ viewport: DESKTOP_WINDOW })

  await page.addInitScript(noteHeights)
  await page.goto(`${site.address}/components/${name}?device=web`)
  await waitForScreen(page)

  // Drawn at its height at once, and never another.
  expect(await readHeights(page)).toEqual([writtenHeight])
  expect(await readUnreachableWords(page)).toEqual([])

  await page.setViewportSize(NARROW_DESKTOP_WINDOW)
  await page.waitForTimeout(500)

  expect(await readUnreachableWords(page)).toEqual([])

  await page.setViewportSize(DESKTOP_WINDOW)

  const neededHeight = await measureWindowHeight(page)
  const outOfDatePixels = Math.abs(neededHeight - Number(writtenHeight))

  expect(
    outOfDatePixels,
    `${name} needs ${neededHeight} pixels, but ${writtenHeight} is written. Run: ${WRITE_COMMAND}`,
  ).toBeLessThanOrEqual(OTHER_COMPUTER_PIXELS)

  await page.close()
}

function describeScreenWindows() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(screenNames)(
    '%s has its height from the first drawing and can be read to its end',
    { timeout: PAGE_MILLISECONDS },
    async function showsWholeScreen(name) {
      await expectWrittenWindow(site.browser, name)
    },
  )
}

describe('the window of a browser on the stage', describeScreenWindows)
