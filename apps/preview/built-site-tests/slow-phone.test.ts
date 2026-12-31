import type { ViewportSize } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import en from '../src/en.json' with { type: 'json' }

// What the browser notes when a part of the page jumps to another place.
interface LayoutShift extends PerformanceEntry {
  value: number
  sources: {
    node: (Node & { outerHTML?: string; data?: string }) | null
    previousRect: DOMRectReadOnly
    currentRect: DOMRectReadOnly
  }[]
}

declare global {
  interface Window {
    jumps: number
    movedParts: string[]
  }
}

const SCRIPT_FILES = '**/_expo/static/js/web/*'
const phone = { width: 412, height: 823 }
const smallLaptop = { width: 1100, height: 900 }
const laptop = { width: 1440, height: 900 }
// Google calls up to 0.1 good. On a laptop the page still moves a little when it
// wakes up.
const MOST_JUMPS_ON_PHONE = 0.02
const MOST_JUMPS_ON_LAPTOP = 0.05
// A key of the heading can still make room for the next one.
const MOST_JUMPS_OF_LATE_PART = 0.005

const kindsOfPages = [
  '/',
  '/compare',
  '/components/button',
  '/components/cart-screen',
  '/design',
  '/components/icon',
]

// A browser scrolls smoothly, so the page moves a moment after the key.
const TIME_TO_SCROLL = 300

// The browser draws what has arrived, and then notes what jumped.
const TIME_TO_DRAW = 300

// The first line of the script in early-fit.web.tsx.
const SCRIPT_THAT_FITS_PHONES = 'const heightAroundPhones'

// The switch above the phones: iPhone, Android or both.
const PHONE_CHOICE = `aria-label="${en.stagePhones}"`
const SECOND_PHONE_CHOICE = `>${en.stageAndroid}<`

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// The page is drawn, and its scripts come when the test says so.
async function openWithoutScripts(path: string, viewport = phone) {
  const page = await site.browser.newPage({ viewport })
  const scripts = Promise.withResolvers<void>()

  await page.route(SCRIPT_FILES, async function holdBack(route) {
    await scripts.promise
    await route.continue()
  })
  await page.goto(`${site.address}${path}`, { waitUntil: 'commit' })
  await page.getByRole('main').waitFor()

  return { page, letScriptsCome: scripts.resolve }
}

// The page works, and the ones on its phones still wait for their scripts.
async function openWithSleepingPhones(path: string) {
  const page = await site.browser.newPage({ viewport: phone })

  await page.route(SCRIPT_FILES, async function holdBackOnPhones(route) {
    const isForPage = route.request().frame() == page.mainFrame()

    if (isForPage) {
      await route.continue()
    }
  })
  await page.goto(`${site.address}${path}`, { waitUntil: 'commit' })

  return page
}

// Runs in the page. The browser adds up what moves while nobody touches it. A
// test that fails names what moved, from where to where.
function addUpJumps() {
  window.jumps = 0
  window.movedParts = []

  function writePlace({ x, y, width, height }: DOMRectReadOnly) {
    const sides = [x, y, width, height].map(Math.round)

    return sides.join(' ')
  }

  function isLayoutShift(entry: PerformanceEntry): entry is LayoutShift {
    return entry.entryType == 'layout-shift'
  }

  const observer = new PerformanceObserver(function addJumps(jumps) {
    for (const jump of jumps.getEntries().filter(isLayoutShift)) {
      window.jumps += jump.value

      for (const { node, previousRect, currentRect } of jump.sources) {
        const part = (node?.outerHTML ?? node?.data ?? 'gone').slice(0, 120)
        const placeBefore = writePlace(previousRect)
        const placeAfter = writePlace(currentRect)

        window.movedParts.push(
          `${jump.value.toFixed(3)}: ${placeBefore} became ${placeAfter}: ${part}`,
        )
      }
    }
  })

  observer.observe({ type: 'layout-shift', buffered: true })
}

function readJumps() {
  return { jumps: window.jumps, movedParts: window.movedParts.join('\n') }
}

function isPageAwake() {
  const page = document.querySelector('[role=main]')

  if (page == null) {
    throw new Error('The page has no main part')
  }

  return Object.keys(page).some(function isMarkOfReact(name) {
    return name.startsWith('__react')
  })
}

// Runs in the page. The Space key scrolls whatever can be scrolled.
function readScrollPlaces() {
  return [...document.querySelectorAll('*')].map(function readPlace(element) {
    return element.scrollTop
  })
}

async function measureJumps(
  path: string,
  viewport: ViewportSize,
  savedPhones?: 'iphone' | 'android',
) {
  const { page, letScriptsCome } = await openWithoutScripts(path, viewport)

  if (savedPhones != undefined) {
    // The next opening is the second visit of somebody who chose these phones.
    await page.evaluate(function savePhones(phones) {
      localStorage.setItem('touchmade-phones', phones)
    }, savedPhones)
    await page.reload({ waitUntil: 'commit' })
    await page.getByRole('main').waitFor()
  }

  await page.evaluate(addUpJumps)
  letScriptsCome()
  await page.waitForFunction(isPageAwake)
  await page.waitForLoadState('networkidle')

  const measuredJumps = await page.evaluate(readJumps)

  await page.close()

  return measuredJumps
}

interface UnfinishedPage {
  path: string
  viewport: ViewportSize
  // The first words that arrive late.
  lateWords: string
}

// The page as it is while the rest of it still arrives. A script that the test
// holds back stands before the part with the late words. The page never wakes
// up: what jumps then has a test of its own.
async function openUnfinishedPage(unfinishedPage: UnfinishedPage) {
  const { path, viewport, lateWords } = unfinishedPage
  const page = await site.browser.newPage({ viewport })
  const restOfPage = Promise.withResolvers<void>()

  await page.route(SCRIPT_FILES, function stayAsleep() {})
  await page.route('**/held-back.js', async function holdBack(route) {
    await restOfPage.promise
    await route.fulfill({ contentType: 'text/javascript', body: '' })
  })
  await page.route(`${site.address}${path}`, async function interrupt(route) {
    const builtPage = await route.fetch()
    const html = await builtPage.text()
    const startOfWords = html.indexOf(lateWords)

    if (startOfWords == -1) {
      throw new Error(`The page ${path} has no words "${lateWords}"`)
    }

    const startOfPart = html.lastIndexOf('<', startOfWords)
    const arrivedHtml = html.slice(0, startOfPart)
    const lateHtml = html.slice(startOfPart)

    await route.fulfill({
      contentType: 'text/html; charset=utf-8',
      body: `${arrivedHtml}<script src="/held-back.js"></script>${lateHtml}`,
    })
  })
  await page.goto(`${site.address}${path}`, { waitUntil: 'commit' })
  await page.getByRole('heading', { level: 1 }).waitFor()

  return { page, letRestCome: restOfPage.resolve }
}

// What jumps when the rest of the page arrives, until all these parts are seen.
async function measureLateJumps(
  unfinishedPage: UnfinishedPage,
  waitingParts: string[],
) {
  const { page, letRestCome } = await openUnfinishedPage(unfinishedPage)

  await page.evaluate(addUpJumps)
  await page.waitForTimeout(TIME_TO_DRAW)
  await page.evaluate(function forgetEarlierJumps() {
    window.jumps = 0
    window.movedParts = []
  })
  letRestCome()

  for (const part of waitingParts) {
    await page.locator(part).waitFor()
  }

  await page.waitForTimeout(TIME_TO_DRAW)

  const measuredJumps = await page.evaluate(readJumps)

  await page.close()

  return measuredJumps
}

function describeSlowPhone() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('a press before the page is ready works as soon as it is', async function keepsPress() {
    const { page, letScriptsCome } =
      await openWithoutScripts('/components/button')
    const rightToLeft = page.getByRole('button', { name: 'Right to left' })

    await rightToLeft.click()
    expect(await rightToLeft.getAttribute('aria-pressed')).toBe('false')
    letScriptsCome()

    await expect
      .poll(function readState() {
        return rightToLeft.getAttribute('aria-pressed')
      })
      .toBe('true')
    await page.close()
  }, 30000)

  test.each(['Enter', 'Space'])(
    'the %s key on a button before the page is ready works as soon as it is',
    async function keepsKey(keyName) {
      const { page, letScriptsCome } = await openWithoutScripts('/')

      const violet = page.getByRole('button', { name: 'Violet' })

      await violet.focus()

      const placeBefore = await page.evaluate(readScrollPlaces)

      await page.keyboard.press(keyName)
      await page.waitForTimeout(TIME_TO_SCROLL)
      expect(await page.evaluate(readScrollPlaces)).toEqual(placeBefore)
      letScriptsCome()
      await expect
        .poll(function readState() {
          return violet.getAttribute('aria-pressed')
        })
        .toBe('true')
      await page.close()
    },
    30000,
  )

  test('somebody who presses twice because nothing happens gets it once', async function countsOnce() {
    const { page, letScriptsCome } =
      await openWithoutScripts('/components/button')
    const rightToLeft = page.getByRole('button', { name: 'Right to left' })
    const settings = page.getByRole('button', { name: 'Settings', exact: true })

    await rightToLeft.click()
    await rightToLeft.click()
    await settings.click()
    letScriptsCome()

    // The settings were pressed last, so everything before them has happened.
    await page.getByRole('complementary', { name: 'Settings' }).waitFor()
    expect(await rightToLeft.getAttribute('aria-pressed')).toBe('true')
    await page.close()
  }, 30000)

  // A browser only copies within a few seconds of a real press.
  test('a late copy says that it needs another press, and then copies', async function neverPretendsToCopy() {
    const { page, letScriptsCome } =
      await openWithoutScripts('/components/button')
    const message = page.getByRole('alert').filter({ hasText: 'Press copy' })

    await page.getByRole('button', { name: 'Copy the command' }).first().click()
    await page.waitForFunction(function isPressTooOld() {
      return navigator.userActivation.isActive == false
    })
    letScriptsCome()
    await message.waitFor()

    // This browser copies nothing without it. A visitor's browser asks for no
    // more than the press.
    await page.context().grantPermissions(['clipboard-write'])
    await page.getByRole('button', { name: 'Copy the command' }).first().click()
    await page.getByRole('button', { name: 'Copied' }).first().waitFor()
    expect(await message.isVisible()).toBe(false)
    await page.close()
  }, 30000)

  test('without its list of assistants, the copy menu still opens and says so', async function opensWithoutList() {
    const page = await site.browser.newPage({ viewport: phone })

    await page.route('**/assistant-list-*', function loseList(route) {
      return route.abort()
    })
    await page.goto(`${site.address}/components/button`)
    await page
      .getByRole('button', { name: 'More ways to use this page' })
      .click()

    await page.getByRole('link', { name: 'View as plain text' }).waitFor()
    await page.getByText("The rest didn't load.").waitFor()
    await page.close()
  }, 30000)

  test('a page that is left before its phones are awake takes no copy of the website along', async function copiesOnlyWhatIsSeen() {
    const page = await openWithSleepingPhones('/components/button')

    await page.waitForFunction(function isEachPhoneOpen() {
      const windows = [
        ...document.querySelectorAll<HTMLIFrameElement>('#stage-object iframe'),
      ]

      return (
        windows.length > 0 &&
        windows.every(function hasOpenedItsPage({ contentDocument }) {
          return (
            contentDocument?.location.pathname == '/on-device' &&
            contentDocument.body != null
          )
        })
      )
    })

    const copiedWebsites = await page.evaluate(async function leavePage() {
      const link = document.querySelector<HTMLAnchorElement>(
        'a[href="/components/slider"]',
      )

      if (link == null) {
        throw new Error('The page has no link to the slider')
      }

      link.click()

      while (document.querySelector('#page-turn .page-picture') == null) {
        await new Promise(requestAnimationFrame)
      }

      return document.querySelectorAll('#page-turn #docs-scroller').length
    })

    expect(copiedWebsites).toBe(0)
    await page.close()
  }, 30000)

  test('while the page still arrives, the phones are not seen before they have their size', async function waitsForSize() {
    const { page } = await openUnfinishedPage({
      path: '/components/icon',
      viewport: phone,
      lateWords: SCRIPT_THAT_FITS_PHONES,
    })

    await page.locator('#stage-phones').waitFor({ state: 'attached' })
    expect(await page.locator('#stage-phones').isVisible()).toBe(false)
    await page.close()
  }, 30000)

  test.each([
    {
      latePart: 'the size of the phones',
      path: '/components/icon',
      viewport: smallLaptop,
      lateWords: SCRIPT_THAT_FITS_PHONES,
    },
    {
      latePart: 'the end of the heading',
      path: '/components/button',
      viewport: phone,
      lateWords: 'Needs react-native-svg',
    },
    {
      latePart: 'the command to add it, beside the title',
      path: '/components/button',
      viewport: smallLaptop,
      lateWords: 'data-testid="code"',
    },
    {
      latePart: 'the choice of phones on a phone',
      path: '/components/button',
      viewport: phone,
      lateWords: PHONE_CHOICE,
    },
    {
      latePart: 'the second half of that choice',
      path: '/components/button',
      viewport: phone,
      lateWords: SECOND_PHONE_CHOICE,
    },
    {
      latePart: 'the choice of phones on a small laptop',
      path: '/components/icon',
      viewport: smallLaptop,
      lateWords: PHONE_CHOICE,
    },
    {
      latePart: 'the choice of phones above a whole screen',
      path: '/components/cart-screen',
      viewport: phone,
      lateWords: PHONE_CHOICE,
    },
  ])(
    'nothing jumps when $latePart arrives late',
    async function arrivesWithoutJump(unfinishedPage) {
      const { jumps, movedParts } = await measureLateJumps(unfinishedPage, [
        '#facts-in-heading',
        '#stage-phones',
        '#stage-end',
      ])

      expect(jumps, movedParts).toBeLessThan(MOST_JUMPS_OF_LATE_PART)
    },
    30000,
  )

  test.each([
    {
      latePart: 'the phone on a phone',
      viewport: phone,
      lateWords: 'id="compare-phone"',
    },
    {
      latePart: 'the phone on a small laptop',
      viewport: smallLaptop,
      lateWords: 'id="compare-phone"',
    },
    {
      latePart: 'the screen of the phone on a laptop',
      viewport: laptop,
      lateWords: 'data-live-part="today"',
    },
    {
      latePart: 'the last component on a laptop',
      viewport: laptop,
      lateWords: 'data-live-part="live-chart"',
    },
  ])(
    'nothing on the page /compare jumps when $latePart arrives late',
    async function arrivesWithoutJump({ viewport, lateWords }) {
      const { jumps, movedParts } = await measureLateJumps(
        { path: '/compare', viewport, lateWords },
        ['#compare-phone', '[data-live-part=live-chart]'],
      )

      expect(jumps, movedParts).toBeLessThan(MOST_JUMPS_OF_LATE_PART)
    },
    30000,
  )

  test.each(kindsOfPages)(
    'nothing on the page %s jumps while it wakes up',
    async function staysInPlace(path) {
      const { jumps, movedParts } = await measureJumps(path, phone)

      expect(jumps, movedParts).toBeLessThan(MOST_JUMPS_ON_PHONE)
    },
    30000,
  )

  test.each(kindsOfPages)(
    'nothing on the page %s jumps on a small laptop either',
    async function staysInPlace(path) {
      const { jumps, movedParts } = await measureJumps(path, smallLaptop)

      expect(jumps, movedParts).toBeLessThan(MOST_JUMPS_ON_LAPTOP)
    },
    30000,
  )

  // One phone is drawn larger than two, so what changes on it counts for more.
  test.each(['iphone', 'android'] as const)(
    'the icons stay in place while they wake up, for somebody who chose only the %s',
    async function staysInPlace(savedPhones) {
      const { jumps, movedParts } = await measureJumps(
        '/components/icon',
        smallLaptop,
        savedPhones,
      )

      expect(jumps, movedParts).toBeLessThan(MOST_JUMPS_ON_PHONE)
    },
    30000,
  )

  test('the title of the front page keeps its lines when its letters arrive late', async function keepsLines() {
    const page = await site.browser.newPage({ viewport: phone })
    const letters = Promise.withResolvers<void>()
    const title = page.getByRole('heading', { level: 1 })

    await page.route('**/*.woff2', async function holdBack(route) {
      await letters.promise
      await route.continue()
    })
    await page.goto(site.address, { waitUntil: 'commit' })
    await title.waitFor()

    const placeBefore = await title.boundingBox()

    letters.resolve()
    await page.waitForFunction(function haveLettersArrived() {
      return document.fonts.check('400 36px Site')
    })
    expect(await title.boundingBox()).toEqual(placeBefore)
    await page.close()
  }, 30000)
}

describe('a page on a slow phone', describeSlowPhone)
