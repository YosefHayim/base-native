import { readFileSync } from 'node:fs'
import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'

const laptop = { width: 1440, height: 900 }
const SCRIPT_FILES = '**/_expo/static/js/web/*'
const TIME_TO_OPEN = 1000

const PRESSED_PLACE = '[data-place="2"]'

const waysToAskAgain = [
  {
    wayToAskAgain: 'the connection returns',
    async askAgain(page: Page) {
      await page.context().setOffline(true)
      await page.context().setOffline(false)
    },
  },
  {
    wayToAskAgain: 'somebody presses the phone',
    askAgain(page: Page) {
      return page.locator(`${PRESSED_PLACE} [data-phone]`).click()
    },
  },
  {
    wayToAskAgain: 'the phone comes back into the row',
    async askAgain(page: Page) {
      await pushRow(page, 6000)
      await pushRow(page, -6000)
    },
  },
]

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function readSeenPhones() {
  const screens = [...document.querySelectorAll('.pricing-screen')]
  const seenScreens = screens.filter(function isSeen(screen) {
    const { left, right } = screen.getBoundingClientRect()

    return right > 0 && left < window.innerWidth
  })

  return seenScreens.map(function readPhone(screen) {
    const [firstPart] = screen.children

    return {
      height: screen.getBoundingClientRect().height,
      isEmpty: firstPart == null,
      // React leaves its marks on every element that it looks after.
      isAlive:
        firstPart != null &&
        Object.keys(firstPart).some(function isMark(name) {
          return name.startsWith('__react')
        }),
    }
  })
}

// The pushes of one drawing would count as one.
async function pushRow(page: Page, pixels: number) {
  await page.locator('#pricing-row').dispatchEvent('wheel', {
    deltaX: pixels,
    deltaY: 0,
    bubbles: true,
    cancelable: true,
  })
  await page.waitForTimeout(TIME_TO_OPEN)
}

function isAlive(phone: Element) {
  const firstPart = phone.querySelector('.pricing-screen')?.firstElementChild

  return Object.keys(firstPart ?? {}).some(function isMark(name) {
    return name.startsWith('__react')
  })
}

async function countEmptyPhones(page: Page) {
  const phones = await page.evaluate(readSeenPhones)

  return phones.filter(function isEmptyPhone({ isEmpty }) {
    return isEmpty
  }).length
}

function describeLateScreens() {
  beforeAll(openSite, 60_000)
  afterAll(closeSite)

  test('while the scripts of the first screens load, their pictures stand there at full size', async function keepsPictures() {
    const page = await site.browser.newPage({ viewport: laptop })
    const { promise: isReleased, resolve: release } =
      Promise.withResolvers<void>()

    const builtPage = readFileSync(`${builtFolder}/pricing.html`, 'utf8')

    // The page names its own scripts. All others come later.
    await page.route(SCRIPT_FILES, async function sendOwnFirst(route) {
      const { pathname } = new URL(route.request().url())

      if (builtPage.includes(pathname) == false) {
        await isReleased
      }

      await route.continue()
    })
    await page.goto(`${site.address}/pricing`)
    await page.waitForTimeout(TIME_TO_OPEN)

    const [firstPhone] = await page.evaluate(readSeenPhones)

    if (firstPhone == undefined) {
      throw new Error('No phone is seen on the pricing page')
    }

    expect(firstPhone.isEmpty).toBe(false)
    expect(firstPhone.isAlive).toBe(false)

    release()
    await expect
      .poll(async function readFirstPhone() {
        const [phone] = await page.evaluate(readSeenPhones)

        return phone
      })
      .toEqual({ ...firstPhone, isAlive: true })
    await page.close()
  }, 30_000)

  test.each(waysToAskAgain)(
    'a phone whose script was lost works once $wayToAskAgain',
    async function comesBack({ askAgain }) {
      // The row stands still, so nothing but this asks again.
      const page = await site.browser.newPage({
        viewport: laptop,
        reducedMotion: 'reduce',
      })
      const builtPage = readFileSync(`${builtFolder}/pricing.html`, 'utf8')

      await page.route(SCRIPT_FILES, function loseLaterFiles(route) {
        const { pathname } = new URL(route.request().url())

        if (builtPage.includes(pathname)) {
          return route.continue()
        }

        return route.abort()
      })
      await page.goto(`${site.address}/pricing`)
      await page.waitForTimeout(TIME_TO_OPEN)

      const phone = page.locator(PRESSED_PLACE)

      expect(await phone.evaluate(isAlive)).toBe(false)

      await page.unroute(SCRIPT_FILES)
      await askAgain(page)
      await expect
        .poll(function readPhone() {
          return phone.evaluate(isAlive)
        })
        .toBe(true)
      await page.close()
    },
    30_000,
  )

  test('from another page, no phone in the window is empty, also not after the row was pushed', async function arrivesComplete() {
    const page = await site.browser.newPage({ viewport: laptop })

    await page.goto(`${site.address}/components/button`)
    await page.locator('#page-turn').waitFor({ state: 'attached' })
    await page.waitForTimeout(TIME_TO_OPEN)
    await page.evaluate(function pressLink() {
      const link =
        document.querySelector<HTMLAnchorElement>('a[href="/pricing"]')

      if (link == null) {
        throw new Error('The page has no link to the pricing page')
      }

      link.click()
    })
    await page.locator('#pricing-row').waitFor()

    expect(await countEmptyPhones(page)).toBe(0)

    for (let push = 0; push < 12; push += 1) {
      await page.locator('#pricing-row').dispatchEvent('wheel', {
        deltaX: 300,
        deltaY: 0,
        bubbles: true,
        cancelable: true,
      })
      await page.waitForTimeout(100)

      expect(await countEmptyPhones(page)).toBe(0)
    }

    await page.close()
  }, 30_000)
}

describe(
  'the screens of the booking app that come after the page',
  describeLateScreens,
)
