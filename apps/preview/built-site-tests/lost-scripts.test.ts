import { existsSync, readFileSync } from 'node:fs'
import type { Page, Route } from 'playwright'
import { firefox } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'

const PATH = '/components/button'
const FIRST_SCRIPT = '**/__expo-metro-runtime-*'
const SLOW_ANSWER = 1500

// The checks on GitHub only have Chromium.
const isFirefoxMissing = existsSync(firefox.executablePath()) == false

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function findSharedScript() {
  const builtPage = readFileSync(`${builtFolder}${PATH}.html`, 'utf8')
  const [, afterScript] = builtPage.split('src="/_expo/static/js/web/__shared-')

  if (afterScript == undefined) {
    throw new Error(`The page ${PATH} asks for no shared script`)
  }

  const [name] = afterScript.split('"')

  return `**/__shared-${name}`
}

async function openPage() {
  const page = await site.browser.newPage()
  const visits: string[] = []

  page.on('request', function noteVisit(request) {
    const isOwnVisit = request.frame() == page.mainFrame()

    if (request.isNavigationRequest() && isOwnVisit) {
      visits.push(request.url())
    }
  })

  return { page, visits }
}

// React leaves its marks on every element that it looks after.
function isAlive(main: Element) {
  return Object.keys(main).some(function isMark(name) {
    return name.startsWith('__react')
  })
}

async function waitUntilAlive(page: Page) {
  await expect
    .poll(function readMain() {
      return page.locator('[role=main]').evaluate(isAlive)
    })
    .toBe(true)
}

async function sendLate(route: Route) {
  await new Promise(function wait(resolve) {
    setTimeout(resolve, SLOW_ANSWER)
  })
  await route.continue()
}

// Firefox tells of a lost script at once, Chromium only when its turn comes.
function tellOfLostScriptAtOnce(namePart: string) {
  const watcher = new MutationObserver(function findScript() {
    const lostScript = document.querySelector(`script[src*="${namePart}"]`)

    if (lostScript != null) {
      watcher.disconnect()
      lostScript.dispatchEvent(new Event('error'))
    }
  })

  watcher.observe(document, { childList: true, subtree: true })
}

async function loseScriptBeforeTheOthers(page: Page) {
  const lostScript = findSharedScript()

  await page.route(FIRST_SCRIPT, sendLate)
  await page.route(lostScript, function loseFile(route) {
    return route.abort()
  })
  await page.goto(`${site.address}${PATH}`, { waitUntil: 'commit' })
  await page.getByRole('alert').waitFor()
  await page.waitForTimeout(SLOW_ANSWER * 2)

  expect(await page.locator('[role=main]').innerText()).toContain('Button')
}

function describeLostScripts() {
  beforeAll(openSite, 60_000)
  afterAll(closeSite)

  test('a page that lost one of its scripts loads once more by itself and then works', async function loadsOnceMore() {
    const { page, visits } = await openPage()

    await page.route(
      findSharedScript(),
      function loseFile(route) {
        return route.abort()
      },
      { times: 1 },
    )
    await page.goto(`${site.address}${PATH}`)
    await waitUntilAlive(page)

    expect(visits.length).toBe(2)
    expect(await page.getByRole('alert').count()).toBe(0)
    await page.close()
  }, 30_000)

  test('a page that loses the script again keeps its words, says so, and offers to try again', async function saysSo() {
    const { page, visits } = await openPage()
    const sharedScript = findSharedScript()

    await page.route(sharedScript, function loseFile(route) {
      return route.abort()
    })
    await page.goto(`${site.address}${PATH}`)

    const message = page.getByRole('alert')

    await message.waitFor()

    expect(await message.innerText()).toContain("didn't load")
    expect(visits.length).toBe(2)
    expect(await page.locator('[role=main]').innerText()).toContain('Button')

    await page.unroute(sharedScript)
    await message.getByRole('button', { name: 'Try again' }).click()
    await waitUntilAlive(page)

    expect(await message.count()).toBe(0)
    await page.close()
  }, 30_000)

  test('the words stay when the other scripts arrive after the loss', async function keepsWords() {
    const { page } = await openPage()

    const sharedScriptName = findSharedScript().split('/').at(-1)

    if (sharedScriptName == undefined) {
      throw new Error('The shared script has no name')
    }

    await page.addInitScript(tellOfLostScriptAtOnce, sharedScriptName)
    await loseScriptBeforeTheOthers(page)
    await page.close()
  }, 30_000)

  test.skipIf(isFirefoxMissing)(
    'the words stay in Firefox too',
    async function keepsWordsInFirefox() {
      const browser = await firefox.launch()

      await loseScriptBeforeTheOthers(await browser.newPage())
      await browser.close()
    },
    30_000,
  )

  test('loading once more brings the reader back to the same place', async function keepsPlace() {
    const { page, visits } = await openPage()
    const { promise: isScrolled, resolve: loseNow } =
      Promise.withResolvers<void>()

    await page.route(
      findSharedScript(),
      async function loseFile(route) {
        await isScrolled
        await route.abort()
      },
      { times: 1 },
    )
    await page.goto(`${site.address}${PATH}`, { waitUntil: 'commit' })

    const main = page.locator('[role=main]')

    await page.locator('#lost-scripts').waitFor({ state: 'attached' })
    await main.evaluate(function scrollDown(scroller) {
      scroller.scrollTop = 1500
    })
    loseNow()
    await expect
      .poll(function countVisits() {
        return visits.length
      })
      .toBe(2)
    await waitUntilAlive(page)

    expect(
      await main.evaluate(function readPlace(scroller) {
        return scroller.scrollTop
      }),
    ).toBe(1500)
    await page.close()
  }, 30_000)
}

describe('a page that lost one of its own scripts', describeLostScripts)
