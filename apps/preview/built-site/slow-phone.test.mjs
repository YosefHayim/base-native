import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const SCRIPT_FILES = '**/_expo/static/js/web/*'
const phone = { width: 412, height: 823 }
const smallLaptop = { width: 1100, height: 900 }
// Google calls up to 0.1 good. On a laptop the phones keep their place, but are
// drawn again in another size of their own, which counts a little.
const MOST_JUMPS_ON_PHONE = 0.02
const MOST_JUMPS_ON_LAPTOP = 0.05

const kindsOfPages = [
  '/',
  '/components/button',
  '/components/cart-screen',
  '/design',
  '/components/icon',
]

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// The page is drawn, and its scripts come when the test says so.
async function openWithoutScripts(path, viewport = phone) {
  const page = await site.browser.newPage({ viewport })
  let letScriptsCome

  const scriptsMayCome = new Promise(function keepWaiting(resolve) {
    letScriptsCome = resolve
  })

  await page.route(SCRIPT_FILES, async function holdBack(route) {
    await scriptsMayCome
    await route.continue()
  })
  await page.goto(`${site.address}${path}`, { waitUntil: 'commit' })
  await page.getByRole('main').waitFor()

  return { page, letScriptsCome }
}

// Runs in the page. The browser adds up what moves while nobody touches it.
function addUpJumps() {
  window.jumps = 0

  const observer = new PerformanceObserver(function addJumps(jumps) {
    for (const jump of jumps.getEntries()) {
      window.jumps += jump.value
    }
  })

  observer.observe({ type: 'layout-shift', buffered: true })
}

function isPageAwake() {
  const page = document.querySelector('[role=main]')

  return Object.keys(page).some(function isMarkOfReact(name) {
    return name.startsWith('__react')
  })
}

async function measureJumps(path, viewport) {
  const { page, letScriptsCome } = await openWithoutScripts(path, viewport)

  await page.evaluate(addUpJumps)
  letScriptsCome()
  await page.waitForFunction(isPageAwake)
  await page.waitForLoadState('networkidle')

  const jumps = await page.evaluate(function readJumps() {
    return window.jumps
  })

  await page.close()

  return jumps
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

  test.each(kindsOfPages)(
    'nothing on the page %s jumps while it wakes up',
    async function staysInPlace(path) {
      const jumps = await measureJumps(path, phone)

      expect(jumps).toBeLessThan(MOST_JUMPS_ON_PHONE)
    },
    30000,
  )

  test.each(kindsOfPages)(
    'nothing on the page %s jumps on a small laptop either',
    async function staysInPlace(path) {
      const jumps = await measureJumps(path, smallLaptop)

      expect(jumps).toBeLessThan(MOST_JUMPS_ON_LAPTOP)
    },
    30000,
  )
}

describe('a page on a slow phone', describeSlowPhone)
