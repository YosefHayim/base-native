// The desktop window of a whole screen in the built site: how a headless browser
// opens it and measures how tall it has to be. The script that writes the
// heights and the test that checks them both measure with this.
import { readdirSync } from 'node:fs'

import type { Page } from 'playwright'

import {
  SHORTEST_SCREEN,
  TALLEST_SCREEN,
} from '../src/docs/component-page/stage/screen-height.ts'

export const WRITE_COMMAND = 'pnpm --filter preview screen-heights'
export const DESKTOP_WINDOW = { width: 1190, height: 770 }

// Every page of a whole screen. The guide to a first screen isn't one.
export const screenNames = readdirSync(new URL('../src/copy', import.meta.url))
  .filter(function isScreenWords(fileName) {
    return fileName.endsWith('-screen.json') && fileName != 'first-screen.json'
  })
  .map(function readName(fileName) {
    return fileName.replace('.json', '')
  })

// The page has its screen in the window, with all that it shows by itself.
export async function waitForScreen(page: Page) {
  // The built page draws a phone first. Only the window of a browser has tabs.
  await page.locator('[data-testid=tab-sign]').waitFor()
  await page.locator('[data-testid=app-screen] *').first().waitFor()
  // Some screens ask or show something by themselves a few seconds in.
  await page.waitForTimeout(4000)
}

// How many pixels of the screen are out of sight.
function readHiddenHeight(page: Page) {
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

      // A small box that scrolls on purpose, such as a wheel, doesn't count.
      return (
        canScroll && !isCovered && part.clientHeight > screen.clientHeight / 2
      )
    })

    const hiddenInScrollers = mainScrollers.map(function readHiddenWords(part) {
      // The box of the words, so that a ring that swells around a caller for
      // a moment doesn't count.
      const content = part.firstElementChild

      if (content == null) {
        return 0
      }

      return content.clientHeight - part.clientHeight
    })
    const hiddenOfScreen = [screen, ...screen.children].map(
      function readHidden(part) {
        return part.scrollHeight - part.clientHeight
      },
    )

    return Math.max(...hiddenOfScreen, ...hiddenInScrollers)
  })
}

// Gives the screen a height, waits for it to rest and reads what stays hidden.
async function readHiddenHeightAt(page: Page, height: number) {
  await page.addStyleTag({
    content: `[data-testid=app-screen]{flex:none!important;height:${height}px!important}`,
  })

  let earlierHeight = Number.NaN
  let hiddenHeight = await readHiddenHeight(page)

  while (hiddenHeight != earlierHeight) {
    earlierHeight = hiddenHeight
    await page.waitForTimeout(600)
    hiddenHeight = await readHiddenHeight(page)
  }

  return hiddenHeight
}

// The lowest screen with nothing out of sight, or else the tallest one. It grows
// step by step, because what a screen shows can grow with it, as a dialog does.
export async function measureWindowHeight(page: Page) {
  let height = SHORTEST_SCREEN
  let hiddenHeight = await readHiddenHeightAt(page, height)

  // One pixel is rounding.
  while (hiddenHeight > 1 && height < TALLEST_SCREEN) {
    height = Math.min(TALLEST_SCREEN, height + Math.ceil(hiddenHeight))
    hiddenHeight = await readHiddenHeightAt(page, height)
  }

  return height
}
