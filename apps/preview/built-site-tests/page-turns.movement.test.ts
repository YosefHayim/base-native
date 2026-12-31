import type { Page, ViewportSize } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

// What somebody could see in one frame.
interface Frame {
  hasPicture: boolean
  hasPage: boolean
  hasMovingParts: boolean
  isWaiting: boolean
}

interface PageToOpen {
  path: string
  size?: ViewportSize
  reducedMotion?: 'reduce'
}

declare global {
  interface Window {
    startWatching: () => void
    frames677: Frame[]
    nextFrame677: number
  }
}

const laptop = { width: 1440, height: 900 }
const phone = { width: 390, height: 844 }

const PAGE_CODE = '**/_expo/static/js/web/**'
const LONGER_THAN_QUIET = 700

// Every way that leads from one page to another.
const waysToAnotherPage = [
  {
    name: 'the list',
    async open(page: Page) {
      await page.locator('#docs-list a[href="/components/speed-dial"]').click()
    },
    arrivesAt: 'Speed dial',
  },
  {
    name: 'the search',
    async open(page: Page) {
      await page.keyboard.press('ControlOrMeta+k')
      await page
        .getByRole('textbox', { name: 'Search components' })
        .fill('Slider')
      await page.keyboard.press('Enter')
    },
    arrivesAt: 'Slider',
  },
  {
    name: 'a similar component',
    async open(page: Page) {
      await page.locator('#similar-components a').first().click()
    },
    arrivesAt: null,
  },
]

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openPage({ path, size = laptop, ...settings }: PageToOpen) {
  const page = await site.browser.newPage({ viewport: size, ...settings })

  await page.addInitScript(watchEveryFrame)
  await page.goto(`${site.address}${path}`)
  await page.locator('#page-turn').waitFor({ state: 'attached' })
  // The page has woken up, so links lead there without loading everything.
  await page.waitForTimeout(1500)

  return page
}

// Notes what somebody could see in each frame, from the press on.
function watchEveryFrame() {
  window.startWatching = function startWatching() {
    window.frames677 = []

    function noteFrame() {
      const layer = document.getElementById('page-turn')
      const livePage = document.querySelector('#docs-scroller, #front-page')

      if (layer == null || livePage == null) {
        throw new Error('The page or the layer of its turns is missing')
      }

      const pictures = [...layer.querySelectorAll('.page-picture')]
      const parts = layer.querySelector(':scope > .page-parts')
      const moment = layer.getAttribute('data-moment')
      const liveStage = document.querySelector('#docs-scroller #preview')

      window.frames677.push({
        hasPicture: pictures.length > 0,
        // While the page is on its way, only the footer or nothing stands there.
        hasPage: liveStage != null || livePage.textContent.length > 200,
        hasMovingParts: moment == 'arriving' && parts != null,
        isWaiting: moment == 'waiting',
      })

      window.nextFrame677 = requestAnimationFrame(noteFrame)
    }

    noteFrame()
  }
}

async function watch(page: Page) {
  await page.evaluate(function start() {
    window.startWatching()
  })
}

function readFrames(page: Page) {
  return page.evaluate(function readNotes() {
    return window.frames677
  })
}

async function slowDown(page: Page, waitForCode: () => Promise<unknown>) {
  await page.route(PAGE_CODE, async function sendLater(route) {
    await waitForCode()
    await route.continue()
  })
}

function waitLongerThanQuiet() {
  return new Promise(function wait(finish) {
    setTimeout(finish, LONGER_THAN_QUIET)
  })
}

async function expectTurnToEnd(page: Page) {
  await expect
    .poll(function countDrawnThings() {
      return page.locator('#page-turn > *').count()
    })
    .toBe(0)
}

function isEmptyFrame({ hasPicture, hasPage }: Frame) {
  return hasPicture == false && hasPage == false
}

function showsOldPage({ hasPicture }: Frame) {
  return hasPicture
}

function showsWait({ isWaiting }: Frame) {
  return isWaiting
}

// The parts are on their way to their places in the next component.
function isBuilding({ hasMovingParts }: Frame) {
  return hasMovingParts
}

// For a moment both pages can stand there. Playwright's own reading would then
// work for seconds on the words of its error, and miss what it waits for.
function readTitle(page: Page) {
  return page.evaluate(function joinTitles() {
    const titles = document.querySelectorAll('#docs-scroller #stage-title')

    return [...titles]
      .map(function readWords(title) {
        return title.textContent
      })
      .join(' and ')
  })
}

async function waitForOneTitle(page: Page) {
  await page.waitForFunction(function hasOneTitle() {
    const titles = document.querySelectorAll('#docs-scroller #stage-title')

    return titles.length == 1
  })
}

function describePageTurns() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(waysToAnotherPage)(
    'through $name, the last component becomes the next one without an empty frame',
    async function turnsInOneMovement({ open, arrivesAt }) {
      const page = await openPage({ path: '/components/button' })

      await slowDown(page, waitLongerThanQuiet)
      await watch(page)
      await open(page)
      await expect
        .poll(function readAddress() {
          return new URL(page.url()).pathname
        })
        .not.toBe('/components/button')
      await waitForOneTitle(page)

      if (arrivesAt != null) {
        expect(await readTitle(page)).toBe(arrivesAt)
      }

      await expectTurnToEnd(page)

      const frames = await readFrames(page)

      expect(frames.filter(isEmptyFrame)).toEqual([])
      expect(frames.some(showsWait)).toBe(true)
      expect(frames.some(isBuilding)).toBe(true)
      await page.close()
    },
    30000,
  )

  test('back and forward turn at once, because both pages have loaded', async function turnsBack() {
    const page = await openPage({ path: '/components/button' })

    await page.locator('#docs-list a[href="/components/speed-dial"]').click()
    // Before that, "Back" would leave the website.
    await expect
      .poll(function readShownTitle() {
        return readTitle(page)
      })
      .toBe('Speed dial')
    await expectTurnToEnd(page)

    const turns: ['back' | 'forward', string][] = [
      ['back', 'Button'],
      ['forward', 'Speed dial'],
    ]

    for (const [direction, title] of turns) {
      await watch(page)
      await page.evaluate(function moveInHistory(way: 'back' | 'forward') {
        window.history[way]()
      }, direction)
      await expect
        .poll(function readShownTitle() {
          return readTitle(page)
        })
        .toBe(title)
      await expectTurnToEnd(page)

      const frames = await readFrames(page)

      expect(frames.filter(isEmptyFrame)).toEqual([])
      expect(frames.some(isBuilding)).toBe(true)
      expect(frames.some(showsWait)).toBe(false)
    }

    await page.close()
  }, 30000)

  test('another press on the way leads to the page that was pressed last', async function lastPressDecides() {
    const page = await openPage({ path: '/components/button' })

    await slowDown(page, waitLongerThanQuiet)
    await watch(page)
    await page.locator('#docs-list a[href="/components/speed-dial"]').click()
    await page.waitForTimeout(400)
    await page.locator('#docs-list a[href="/components/toggle"]').click()
    await waitForOneTitle(page)
    await expectTurnToEnd(page)

    const frames = await readFrames(page)

    expect(await readTitle(page)).toBe('Toggle')
    expect(frames.filter(isEmptyFrame)).toEqual([])
    await page.close()
  }, 30000)

  test('a page that did not load says so, and comes when it is asked for again', async function offersToTryAgain() {
    const page = await openPage({ path: '/components/button' })

    await page.route(PAGE_CODE, function loseCode(route) {
      return route.abort()
    })
    await watch(page)
    await page.locator('#docs-list a[href="/components/speed-dial"]').click()

    const message = page.getByRole('alert')

    await message.waitFor()
    expect(await message.innerText()).toContain("didn't load")

    await page.unroute(PAGE_CODE)
    await message.getByRole('button', { name: 'Try again' }).click()
    await waitForOneTitle(page)
    await expectTurnToEnd(page)

    expect(await message.count()).toBe(0)
    expect(await readTitle(page)).toBe('Speed dial')

    const frames = await readFrames(page)

    expect(frames.filter(isEmptyFrame)).toEqual([])
    await page.close()
  }, 30000)

  test.each(['/design', '/getting-started', '/components', '/'])(
    'on the way to %s the old page stays exactly where it stood',
    async function keepsItsPlace(address) {
      const page = await openPage({ path: '/components/button' })
      const devices = '[data-testid=stage-phone] [data-testid=device]'
      const oldPlace = await page
        .locator(`#docs-scroller ${devices}`)
        .first()
        .boundingBox()

      await slowDown(page, waitLongerThanQuiet)
      await watch(page)
      await page.locator('#docs-top-bar a[href="/"]').first().waitFor()
      await page.evaluate(function pressLink(href: string) {
        const link = document.querySelector<HTMLAnchorElement>(
          `a[href="${href}"]`,
        )

        if (link == null) {
          throw new Error(`The page has no link to ${href}`)
        }

        link.click()
      }, address)

      const picturePlace = await page
        .locator(`.page-picture ${devices}`)
        .first()
        .boundingBox()

      if (oldPlace == null || picturePlace == null) {
        throw new Error('The phone cannot be seen before or after the press')
      }

      expect(Math.abs(picturePlace.x - oldPlace.x)).toBeLessThan(1)
      expect(Math.abs(picturePlace.y - oldPlace.y)).toBeLessThan(1)
      await expect
        .poll(function readAddress() {
          return new URL(page.url()).pathname
        })
        .toBe(address)
      await expectTurnToEnd(page)

      const frames = await readFrames(page)

      expect(frames.filter(isEmptyFrame)).toEqual([])
      await page.close()
    },
    30000,
  )

  test('with less motion the old page only fades', async function onlyFades() {
    const page = await openPage({
      path: '/components/button',
      reducedMotion: 'reduce',
    })

    await page.locator('#docs-list a[href="/components/speed-dial"]').hover()
    await page.waitForTimeout(500)
    await watch(page)
    await page.locator('#docs-list a[href="/components/speed-dial"]').click()
    await expect
      .poll(function readShownTitle() {
        return readTitle(page)
      })
      .toBe('Speed dial')
    await expectTurnToEnd(page)

    const frames = await readFrames(page)

    expect(frames.some(showsOldPage)).toBe(true)
    expect(frames.filter(isEmptyFrame)).toEqual([])
    expect(frames.some(isBuilding)).toBe(false)
    await page.close()
  }, 30000)

  test('the first visit shows its component from the first frame', async function startsWithComponent() {
    const page = await site.browser.newPage({ viewport: laptop })

    await page.route('**/*.js', function neverArrives(route) {
      return route.abort()
    })
    await page.goto(`${site.address}/components/button`)

    const button = page
      .locator('#stage-object')
      .getByRole('button', { name: 'Delete album', includeHidden: true })
      .first()

    expect(
      await button.evaluate(function isSeen(element) {
        return element.checkVisibility({ opacityProperty: true })
      }),
    ).toBe(true)
    expect(
      // The list fades with its own scrolling, which moves nothing by itself.
      await page.evaluate(function countMovements() {
        return document.getAnimations().filter(function runsByItself({
          timeline,
        }) {
          return timeline == document.timeline
        }).length
      }),
    ).toBe(0)
    expect(await page.locator('#page-turn > *').count()).toBe(0)
    await page.close()
  }, 30000)

  test('pointing at a name loads its page, unless data is saved', async function loadsOnRest() {
    for (const [savesData, expectedRequests] of [
      [false, 1],
      [true, 0],
    ]) {
      const page = await openPage({ path: '/components/button' })
      // The card beside the list asks again for the file that is already here.
      const askedFor = new Set()

      await page.evaluate(function chooseData(saveData) {
        Object.defineProperty(navigator, 'connection', {
          value: { saveData },
          configurable: true,
        })
      }, savesData)
      page.on('request', function noteRequest(request) {
        if (request.url().includes('/speed-dial-')) {
          askedFor.add(request.url())
        }
      })
      await page.locator('#docs-list a[href="/components/speed-dial"]').hover()
      await page.waitForTimeout(600)

      expect(askedFor.size).toBe(expectedRequests)
      await page.close()
    }
  }, 30000)

  test('on a phone the bar of the stage never lies over the phone', async function staysBelow() {
    const page = await openPage({ path: '/components/button', size: phone })
    const device = page
      .locator('[data-testid=stage-phone]:not([inert]) [data-testid=device]')
      .first()

    const deviceBox = await device.boundingBox()
    const dockBox = await page.locator('#stage-dock').boundingBox()

    if (deviceBox == null || dockBox == null) {
      throw new Error('The phone or the bar of the stage cannot be seen')
    }

    expect(dockBox.y).toBeGreaterThanOrEqual(deviceBox.y + deviceBox.height)
    await page.close()
  }, 30000)
}

describe('from one page to the next', describePageTurns)
