import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const PATH = '/components/button'
const LIST_SCRIPT = '**/website-list-*'
// The list, the footer, the bar of the sections, and the sections.
const LATE_SCRIPTS = '**/{website-list,docs-footer,page-bar,page-sections}-*'

const phone = { width: 390, height: 844 }
const laptop = { width: 1440, height: 900 }

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// The page itself loads, and these scripts wait until the test lets them come.
async function openWithLateScripts({ viewport, scripts }) {
  const page = await site.browser.newPage({ viewport })
  let letThemCome

  const theyMayCome = new Promise(function keepWaiting(resolve) {
    letThemCome = resolve
  })

  await page.route(scripts, async function holdBack(route) {
    await theyMayCome
    await route.continue()
  })
  await page.goto(`${site.address}${PATH}`, { waitUntil: 'commit' })
  await waitUntilAwake(page, '#docs-top-bar')

  return { page, letThemCome }
}

// React leaves its marks on every element that it looks after.
function isAwake(selector) {
  const element = document.querySelector(selector)

  return (
    element != null &&
    Object.keys(element).some(function isMark(name) {
      return name.startsWith('__react')
    })
  )
}

function waitUntilAwake(page, selector) {
  return page.waitForFunction(isAwake, selector)
}

function describeWakingParts() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('the component answers while everything around it still sleeps', async function wakesFirst() {
    const { page } = await openWithLateScripts({
      viewport: phone,
      scripts: LATE_SCRIPTS,
    })

    await waitUntilAwake(page, '#stage-title')

    for (const part of ['#docs-list', '#docs-footer', '#component-content']) {
      expect(await page.evaluate(isAwake, part), part).toBe(false)
      expect(await page.locator(part).textContent(), part).not.toBe('')
    }

    await page.close()
  }, 30_000)

  test('each part wakes up where the build drew it, and nothing is drawn twice', async function staysTheSame() {
    const { page, letThemCome } = await openWithLateScripts({
      viewport: phone,
      scripts: LATE_SCRIPTS,
    })
    const parts = [
      'docs-list',
      'docs-footer',
      'section-bar',
      'component-content',
    ]

    await page.evaluate(function rememberBuiltParts(ids) {
      window.builtParts = ids.map(function findPart(id) {
        return document.getElementById(id)
      })
    }, parts)
    letThemCome()

    for (const part of parts) {
      await waitUntilAwake(page, `#${part}`)
    }

    const keptParts = await page.evaluate(function countKeptParts(ids) {
      return ids.filter(function isTheBuiltOne(id, order) {
        const standing = document.querySelectorAll(`#${id}`)

        return standing.length == 1 && standing[0] == window.builtParts[order]
      })
    }, parts)

    expect(keptParts).toEqual(parts)
    await page.close()
  }, 30_000)

  test('a menu that is opened before its list is awake opens as soon as it is', async function keepsPress() {
    const { page, letThemCome } = await openWithLateScripts({
      viewport: phone,
      scripts: LIST_SCRIPT,
    })
    const list = page.locator('#docs-list')

    await page
      .getByRole('button', { name: 'Open the list of components' })
      .click()
    await page
      .getByRole('button', { name: 'Close the list of components' })
      .waitFor()
    expect(await list.isVisible()).toBe(false)

    letThemCome()
    await list.waitFor({ state: 'visible' })
    await list.getByRole('textbox').fill('slider')
    await list.getByRole('link', { name: 'Slider', exact: true }).waitFor()
    await page.close()
  }, 30_000)

  test('the list stays in sight when another page is opened before it is awake', async function neverVanishes() {
    const { page, letThemCome } = await openWithLateScripts({
      viewport: laptop,
      scripts: LIST_SCRIPT,
    })
    const list = page.locator('#docs-list')

    await page.locator('#docs-top-links a[href="/design"]').first().click()
    await page.locator('#design-result').waitFor({ state: 'attached' })
    expect(await list.isVisible()).toBe(true)
    expect(await list.locator('a').count()).toBeGreaterThan(300)

    letThemCome()
    await waitUntilAwake(page, '#docs-list')
    expect(await page.locator('#docs-list').count()).toBe(1)
    await page.close()
  }, 30_000)

  test('a list whose script is lost can still be read, and wakes up when somebody goes on', async function asksAgain() {
    const page = await site.browser.newPage({ viewport: laptop })
    let timesAsked = 0

    await page.route(LIST_SCRIPT, async function loseFirstTime(route) {
      timesAsked += 1

      if (timesAsked == 1) {
        await route.abort()

        return
      }

      await route.continue()
    })
    await page.goto(`${site.address}${PATH}`)
    await waitUntilAwake(page, '#docs-footer')
    await expect
      .poll(function readTimes() {
        return timesAsked
      })
      .toBe(1)
    expect(await page.locator('#docs-list a').count()).toBeGreaterThan(300)

    await page.keyboard.press('Tab')
    await waitUntilAwake(page, '#docs-list')
    expect(timesAsked).toBe(2)
    await page.close()
  }, 30_000)

  test.each([
    { size: 'a phone', viewport: phone, windowCount: 1 },
    { size: 'a laptop', viewport: laptop, windowCount: 2 },
  ])(
    'on $size, only the phones that are seen load, and only the component',
    async function loadsOnlyTheComponent({ viewport, windowCount }) {
      const page = await site.browser.newPage({ viewport })
      const pagesOnPhones = []

      page.on('request', function notePage(request) {
        const isOnPhone = request.frame() != page.mainFrame()

        if (isOnPhone && request.isNavigationRequest()) {
          pagesOnPhones.push(new URL(request.url()).pathname)
        }
      })
      await page.goto(`${site.address}${PATH}`)

      const windows = page.locator('#stage-object iframe')
      const component = windows.first().contentFrame().getByRole('button')

      await component.first().waitFor()
      await expect
        .poll(function countWindows() {
          return windows.count()
        })
        .toBe(windowCount)
      expect(pagesOnPhones).toEqual(Array(windowCount).fill('/on-device'))
      expect(
        await windows.first().contentFrame().locator('#docs-top-bar').count(),
      ).toBe(0)
      await page.close()
    },
    30_000,
  )

  test('the search opens with the first press, also before its script is there', async function opensSearch() {
    const { page, letThemCome } = await openWithLateScripts({
      viewport: phone,
      scripts: '**/component-search-*',
    })

    await page.locator('#docs-search').click()
    letThemCome()
    await page.locator('#docs-found').waitFor()
    await page.close()
  }, 30_000)
}

describe('the parts of a page wake up one after the other', describeWakingParts)
