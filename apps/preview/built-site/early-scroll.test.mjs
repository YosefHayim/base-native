import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const lowDesktop = { width: 1440, height: 420 }
const phone = { width: 390, height: 844 }

const LIST = '#docs-list-groups'
const PAGE = '#docs-scroller'
// Longer than the site waits before it shows the open page in the list.
const TIME_TO_JUMP_BACK = 1000

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// A page whose scripts are still on their way, until somebody lets them arrive.
async function openWithoutScripts({ path, viewport }) {
  const page = await site.browser.newPage({ viewport })
  let letScriptsArrive

  const scriptsMayArrive = new Promise(function wait(resolve) {
    letScriptsArrive = resolve
  })

  await page.route('**/*.js', async function sendLater(route) {
    await scriptsMayArrive
    await route.continue()
  })
  await page.goto(`${site.address}${path}`, { waitUntil: 'commit' })
  await page.locator(LIST).waitFor({ state: 'attached' })

  return { page, letScriptsArrive }
}

// React leaves its marks on every element that it looks after.
function waitUntilListIsAwake(page) {
  return page.waitForFunction(function isAwake(selector) {
    const list = document.querySelector(selector)

    return Object.keys(list).some(function isMark(name) {
      return name.startsWith('__react')
    })
  }, LIST)
}

function readPlace(page, selector) {
  return page.locator(selector).evaluate(function read(scroller) {
    return scroller.scrollTop
  })
}

async function scrollWithWheel({ page, selector, distance }) {
  const { x, y, width, height } = await page.locator(selector).boundingBox()

  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.wheel(0, distance)
  await expect
    .poll(function hasScrolled() {
      return readPlace(page, selector)
    })
    .toBeGreaterThan(distance - 1)
}

function describeEarlyScroll() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('a list that somebody scrolls before the scripts arrive stays there', async function staysBeforeScripts() {
    const { page, letScriptsArrive } = await openWithoutScripts({
      path: '/components/button',
      viewport: lowDesktop,
    })

    await scrollWithWheel({ page, selector: LIST, distance: 700 })
    letScriptsArrive()
    await waitUntilListIsAwake(page)
    await page.waitForTimeout(TIME_TO_JUMP_BACK)

    expect(await readPlace(page, LIST)).toBe(700)
    await page.close()
  }, 30000)

  test('a list whose last group is pressed as soon as it is awake stays there', async function staysAfterFirstPress() {
    const { page, letScriptsArrive } = await openWithoutScripts({
      path: '/components/button',
      viewport: lowDesktop,
    })
    const lastTitle = page.locator(`${LIST} [aria-expanded]`).last()

    letScriptsArrive()
    await waitUntilListIsAwake(page)
    await scrollWithWheel({ page, selector: LIST, distance: 700 })
    await lastTitle.click()

    const placeAfterPress = await readPlace(page, LIST)

    await page.waitForTimeout(TIME_TO_JUMP_BACK)

    expect(await lastTitle.getAttribute('aria-expanded')).toBe('true')
    expect(placeAfterPress).toBeGreaterThanOrEqual(700)
    expect(await readPlace(page, LIST)).toBe(placeAfterPress)
    await page.close()
  }, 30000)

  test('a list that nobody touches goes to the open page', async function showsOpenPage() {
    const { page, letScriptsArrive } = await openWithoutScripts({
      path: '/components/voice-orb',
      viewport: lowDesktop,
    })

    letScriptsArrive()

    await expect
      .poll(function seesOpenPage() {
        return page.locator(LIST).evaluate(function isInside(list) {
          const openPage = list.querySelector('a[aria-current]')
          const listEdges = list.getBoundingClientRect()
          const linkEdges = openPage.getBoundingClientRect()

          return (
            linkEdges.top > listEdges.top && linkEdges.bottom < listEdges.bottom
          )
        })
      })
      .toBe(true)
    await page.close()
  }, 30000)

  test('the list in the drawer of a phone stays where a finger or a wheel left it', async function staysInDrawer() {
    const { page, letScriptsArrive } = await openWithoutScripts({
      path: '/components/button',
      viewport: phone,
    })

    letScriptsArrive()
    await waitUntilListIsAwake(page)
    await page
      .getByRole('banner')
      .getByRole('button', { name: 'Open the list of components' })
      .click()
    await scrollWithWheel({ page, selector: LIST, distance: 300 })
    await page.waitForTimeout(TIME_TO_JUMP_BACK)

    expect(await readPlace(page, LIST)).toBe(300)
    await page.close()
  }, 30000)

  test.each(['/components', '/components/button'])(
    'on %s, a page that somebody scrolls before the scripts arrive stays there',
    async function staysOnPage(path) {
      const { page, letScriptsArrive } = await openWithoutScripts({
        path,
        viewport: lowDesktop,
      })

      const start = Date.now()
      const say = (text) => process._rawDebug(`NOTE ${Date.now() - start} ${text}`)

      page.on('console', (message) => say(`console ${message.text().slice(0, 500)}`))
      page.on('pageerror', (error) => say(`error ${error.message.slice(0, 500)}`))
      await scrollWithWheel({ page, selector: PAGE, distance: 500 })
      say('scrolled')

      const placeBefore = await readPlace(page, PAGE)

      letScriptsArrive()
      for (let look = 0; look < 24; look += 1) {
        await new Promise((resolve) => setTimeout(resolve, 500))
        say(await Promise.race([new Promise((resolve) => setTimeout(() => resolve('HANGS'), 1000)), page.evaluate(() => JSON.stringify({
          awake: ['docs-top-bar', 'docs-list', 'docs-list-groups', 'docs-footer', 'docs-page', 'forms'].filter((id) => Object.keys(document.getElementById(id) ?? {}).some((key) => key.startsWith('__react'))),
          lists: document.querySelectorAll('#docs-list-groups').length,
          scripts: performance.getEntriesByType('resource').filter((entry) => entry.initiatorType == 'script').length,
          list: performance.getEntriesByType('resource').some((entry) => entry.name.includes('website-list')),
          alive: document.querySelectorAll('[data-testid=gallery-card-picture] > *').length,
        }))]))
      }
      await waitUntilListIsAwake(page)
      await page.waitForTimeout(TIME_TO_JUMP_BACK)

      expect(await readPlace(page, PAGE)).toBe(placeBefore)
      await page.close()
    },
    30000,
  )
}

describe('a visitor who scrolls early', describeEarlyScroll)
