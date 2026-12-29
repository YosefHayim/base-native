import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const SCRIPT_FILES = '**/_expo/static/js/web/*'
const phone = { width: 412, height: 823 }
// Google calls up to 0.1 good. Below this, nobody sees anything move.
const MOST_JUMPS = 0.02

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
async function openWithoutScripts(path) {
  const page = await site.browser.newPage({ viewport: phone })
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

  test.each(kindsOfPages)(
    'nothing on the page %s jumps while it wakes up',
    async function staysInPlace(path) {
      const { page, letScriptsCome } = await openWithoutScripts(path)

      await page.evaluate(addUpJumps)
      letScriptsCome()
      await page.waitForFunction(isPageAwake)
      await page.waitForLoadState('networkidle')

      const jumps = await page.evaluate(function readJumps() {
        return window.jumps
      })

      expect(jumps).toBeLessThan(MOST_JUMPS)
      await page.close()
    },
    30000,
  )
}

describe('a page on a slow phone', describeSlowPhone)
