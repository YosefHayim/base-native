import { readdir, readFile } from 'node:fs/promises'
import type { Page, ViewportSize } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'

interface LateVisit {
  viewport: ViewportSize
  scripts: string
  path?: string
}

declare global {
  interface Window {
    wasListSeen: boolean
    builtParts: (HTMLElement | null)[]
  }
}

const PATH = '/components/button'
const LIST_SCRIPT = '**/website-list-*'
const SECTIONS_SCRIPT = '**/page-sections-*'
// The list, the footer, the bar of the sections, and the sections.
const LATE_SCRIPTS = '**/{website-list,docs-footer,page-bar,page-sections}-*'

const phone = { width: 390, height: 844 }
const laptop = { width: 1440, height: 900 }

// Longer than a page needs on a computer that has everything.
const TIME_FOR_ONE_PAGE = 1000

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// A script that two places share has only a number for a name, so it is found by
// what it draws.
async function findScriptsThatDraw(id: string) {
  const folder = `${builtFolder}/_expo/static/js/web`
  const names = await readdir(folder)
  const found: string[] = []

  for (const name of names) {
    const script = await readFile(`${folder}/${name}`, 'utf8')

    if (name.endsWith('.js') && script.includes(`"${id}"`)) {
      found.push(name)
    }
  }

  expect(found, `scripts that draw #${id}`).toHaveLength(1)

  return `**/${found[0]}`
}

// The page itself loads, and these scripts wait until the test lets them come.
async function openWithLateScripts({
  viewport,
  scripts,
  path = PATH,
}: LateVisit) {
  const page = await site.browser.newPage({ viewport })
  const lateScripts = Promise.withResolvers<void>()

  await page.route(scripts, async function holdBack(route) {
    await lateScripts.promise
    await route.continue()
  })
  await page.goto(`${site.address}${path}`, { waitUntil: 'commit' })
  await waitUntilAwake(page, '#docs-top-bar')

  return { page, letThemCome: lateScripts.resolve }
}

// React leaves its marks on every element that it looks after.
function isAwake(selector: string) {
  const element = document.querySelector(selector)

  return (
    element != null &&
    Object.keys(element).some(function isMark(name) {
      return name.startsWith('__react')
    })
  )
}

// Runs in the page, and looks at every picture of it.
function watchList() {
  window.wasListSeen = false

  function look() {
    const list = document.querySelector('#docs-list')

    if (list?.checkVisibility({ visibilityProperty: true })) {
      window.wasListSeen = true
    }

    requestAnimationFrame(look)
  }

  look()
}

function readSeenList() {
  return window.wasListSeen
}

function readPlace(scroller: Element) {
  return scroller.scrollTop
}

// The group of the component is still folded, so the filter finds it.
async function openFromList(page: Page) {
  const list = page.locator('#docs-list')

  await list.getByRole('textbox').fill('button')
  await list.locator(`a[href="${PATH}"]`).click()
}

function waitUntilAwake(page: Page, selector: string) {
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

    await page.evaluate(function rememberBuiltParts(ids: string[]) {
      window.builtParts = ids.map(function findPart(id) {
        return document.getElementById(id)
      })
    }, parts)
    letThemCome()

    for (const part of parts) {
      await waitUntilAwake(page, `#${part}`)
    }

    const keptParts = await page.evaluate(function countKeptParts(
      ids: string[],
    ) {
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
      const pagesOnPhones: string[] = []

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
      scripts: await findScriptsThatDraw('docs-found'),
    })

    await page.locator('#docs-search').click()
    letThemCome()
    await page.locator('#docs-found').waitFor()
    await page.close()
  }, 30_000)

  // Nothing of it was built into the page that somebody comes from.
  test('a component that is opened from another page comes with all its parts at once', async function arrivesWhole() {
    const { page, letThemCome } = await openWithLateScripts({
      viewport: laptop,
      scripts: SECTIONS_SCRIPT,
      path: '/getting-started',
    })

    await waitUntilAwake(page, '#docs-list')
    await openFromList(page)
    await page.waitForURL(`**${PATH}`)
    await page.waitForTimeout(TIME_FOR_ONE_PAGE)
    expect(await page.locator('#stage-title').count()).toBe(0)

    letThemCome()
    await page.locator('#stage-title').waitFor()

    for (const part of [
      '#facts-in-heading',
      '#section-bar',
      '#api-reference',
    ]) {
      expect(await page.locator(part).count(), part).toBe(1)
    }

    await page.close()
  }, 30_000)

  test('a component that lost its sections on the way says so, and offers another try', async function saysThatItIsLost() {
    const page = await site.browser.newPage({ viewport: laptop })
    let isLineGone = true

    await page.route(SECTIONS_SCRIPT, async function loseAtFirst(route) {
      if (isLineGone) {
        await route.abort()

        return
      }

      await route.continue()
    })
    await page.goto(`${site.address}/getting-started`)
    await waitUntilAwake(page, '#docs-list')
    await openFromList(page)

    const message = page.locator('#page-wait').getByRole('alert')

    await message.waitFor()
    isLineGone = false
    await message.getByRole('button').click()
    await page.locator('#api-reference').waitFor({ state: 'attached' })
    expect(await message.count()).toBe(0)
    await page.close()
  }, 30_000)

  test('a list that still sleeps never lies over the front page', async function staysAway() {
    const { page, letThemCome } = await openWithLateScripts({
      viewport: laptop,
      scripts: LIST_SCRIPT,
    })
    const list = page.locator('#docs-list')

    expect(await list.isVisible()).toBe(true)
    await page.locator('#docs-top-bar a[href="/"]').click()
    await page.locator('#front-hero').waitFor()
    expect(await list.isVisible()).toBe(false)

    // Also not in the moment between its script and its waking up.
    await page.evaluate(watchList)
    letThemCome()
    await waitUntilAwake(page, '#docs-list')
    expect(await list.isVisible()).toBe(false)
    expect(await page.evaluate(readSeenList)).toBe(false)
    await page
      .getByRole('button', { name: 'Open the list of components' })
      .click()
    await list.waitFor({ state: 'visible' })
    await page.close()
  }, 30_000)

  test('without its search, the search button leads to the list of all components', async function leadsToTheList() {
    const page = await site.browser.newPage({ viewport: laptop })

    const searchScript = await findScriptsThatDraw('docs-found')

    await page.route(searchScript, function lose(route) {
      return route.abort()
    })
    await page.goto(`${site.address}${PATH}`)
    await waitUntilAwake(page, '#docs-top-bar')
    await page.locator('#docs-search').click()
    await page.waitForURL('**/components')
    await page.close()
  }, 30_000)

  test('a reader who scrolled away from a linked section is not pulled back', async function letsReaderGo() {
    const { page, letThemCome } = await openWithLateScripts({
      viewport: laptop,
      scripts: '**/page-bar-*',
      path: `${PATH}#api-reference`,
    })

    await waitUntilAwake(page, '#component-content')
    await page.locator('#docs-scroller').evaluate(function goUp(scroller) {
      scroller.scrollTop = 0
    })
    letThemCome()
    await waitUntilAwake(page, '#section-bar')
    await page.waitForTimeout(TIME_FOR_ONE_PAGE)

    const place = await page.locator('#docs-scroller').evaluate(readPlace)

    expect(place).toBeLessThan(100)
    await page.close()
  }, 30_000)
}

describe('the parts of a page wake up one after the other', describeWakingParts)
