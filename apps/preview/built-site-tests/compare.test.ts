import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { comparison } from '../build-steps/comparison.ts'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import cartWords from '../src/compare/cart-words.json' with { type: 'json' }
import facts from '../src/compare/library-facts.json' with { type: 'json' }

// #294ee0, as a browser says it.
const TOUCHMADE_BLUE = 'rgb(41, 78, 224)'
const SCRIPT_FILES = '**/_expo/static/js/web/*'
const laptop = { width: 1440, height: 900 }
const tallPhone = { width: 390, height: 844 }

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openComparison(viewport = laptop) {
  const page = await site.browser.newPage({ viewport })

  await page.goto(`${site.address}/compare`)

  return page
}

async function openWithoutScripts() {
  const context = await site.browser.newContext({
    javaScriptEnabled: false,
    viewport: tallPhone,
  })
  const page = await context.newPage()

  await page.goto(`${site.address}/compare`)

  return page
}

// Runs in the browser.
function measureWidths() {
  const main = document.querySelector('[role=main]')
  const topBar = document.getElementById('docs-top-bar')

  if (main == null || topBar == null) {
    throw new Error('The page has no main part or no header')
  }

  return {
    pageTooWide: main.scrollWidth - main.clientWidth,
    headerTooWide: topBar.scrollWidth - topBar.clientWidth,
  }
}

async function bringIntoView(page: Page, selector: string) {
  const place = page.locator(selector)

  await place.waitFor({ state: 'attached' })
  await place.evaluate(function scrollThere(element) {
    element.scrollIntoView({ block: 'center' })
  })

  return place
}

function describeCompare() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('without scripts it shows the numbers of every library, with their sources', async function showsEveryRow() {
    const page = await openWithoutScripts()
    const rows = page.locator('#compare-table tbody tr')

    expect(await rows.count()).toBe(comparison.libraries.length)

    for (const [place, library] of comparison.libraries.entries()) {
      const row = rows.nth(place)
      const cells = row.locator('td')
      const sources = await row
        .locator('a')
        .evaluateAll(function readAddresses(links) {
          return links.map(function readAddress(link) {
            return link.getAttribute('href')
          })
        })

      const name = row.getByRole('link', { name: library.name, exact: true })
      const expectedSources = [library.website]

      if (library.notice != null) {
        expect(await row.locator('th').textContent()).toContain(
          library.notice.text,
        )
        expectedSources.push(library.notice.source)
      }

      expectedSources.push(
        library.componentsSource,
        library.packagesSource,
        library.codeSource,
        library.webSource,
      )

      expect(await name.isVisible(), library.name).toBe(true)
      expect(await cells.nth(0).textContent()).toBe(String(library.components))
      expect(await cells.nth(1).textContent()).toBe(String(library.packages))
      expect(sources).toEqual(expectedSources)
    }

    expect(await page.locator('#compare-show-all').isVisible()).toBe(false)
    await page.context().close()
  }, 30000)

  test('without scripts it shows every component, and each stack has a parcel for each package', async function showsEveryPart() {
    const page = await openWithoutScripts()
    const parts = page.locator('#compare-parts figure')
    const stacks = page.locator('.compare-stack')

    expect(await parts.count()).toBe(facts.twelveLibraries.installs.length)

    for (const part of await parts.all()) {
      const component = part.locator('.compare-live')
      const box = await component.boundingBox()

      expect(await component.innerText()).not.toBe('')
      expect(box?.height).toBeGreaterThan(100)
    }

    expect(await stacks.count()).toBe(comparison.stacks.length)

    for (const [place, library] of comparison.stacks.entries()) {
      const stack = stacks.nth(place)

      expect(await stack.locator('i').count()).toBe(library.packages)
      expect(await stack.textContent()).toContain(
        `${library.name}${library.packages} packages${library.components} components`,
      )
    }

    await page.context().close()
  }, 30000)

  test.each([320, 390, 768, 960, 1024, 1180, 1280, 1440])(
    'at %i wide, nothing is cut off at the side, also not in the header',
    async function fits(width) {
      const page = await openComparison({ width, height: 900 })
      const { pageTooWide, headerTooWide } = await page.evaluate(measureWidths)

      expect(pageTooWide).toBe(0)
      expect(headerTooWide).toBe(0)
      await page.close()
    },
  )

  test('with the keyboard, a stack shows its packages and the table shows all libraries', async function worksWithKeys() {
    const page = await openComparison()
    const lastStack = comparison.stacks.at(-1)

    if (lastStack == null) {
      throw new Error('There are no stacks')
    }

    await bringIntoView(page, '#compare-package-names')
    await page.getByRole('button', { name: lastStack.name }).press('Enter')
    await expect
      .poll(function countNames() {
        return page.locator('#compare-package-names li').count()
      })
      .toBe(lastStack.packages)

    const lastRow = page.locator('#compare-table tbody tr').last()

    expect(await lastRow.isVisible()).toBe(false)
    await page.locator('#compare-show-all').press('Enter')
    await lastRow.waitFor()
    await page.close()
  }, 30000)

  test('a press on a component that is still a drawing opens its sheet later, in the design of the page', async function keepsPress() {
    const page = await site.browser.newPage({ viewport: laptop })
    const scripts = Promise.withResolvers<void>()

    await page.route(SCRIPT_FILES, async function holdBack(route) {
      await scripts.promise
      await route.continue()
    })
    await page.goto(`${site.address}/compare`, { waitUntil: 'commit' })
    await page.getByRole('button', { name: 'Choose a café' }).click()

    const book = page.getByRole('button', { name: 'Book a table' })

    expect(await book.count()).toBe(0)
    scripts.resolve()
    await book.waitFor()

    const colors = await book.evaluate(function readColors(button) {
      return [button, ...button.querySelectorAll('*')].map(
        function readColor(part) {
          return getComputedStyle(part).backgroundColor
        },
      )
    })

    expect(colors).toContain(TOUCHMADE_BLUE)
    await page.close()
  }, 30000)

  test('the cart turns from left to right to right to left on all three devices', async function turnsCart() {
    const page = await openComparison()

    await bringIntoView(page, '#compare-devices')
    await page.getByRole('button', { name: cartWords.hebrew.name }).click()

    const totals = page
      .locator('#compare-devices')
      .getByText(cartWords.hebrew.words.total)

    await expect
      .poll(function countTotals() {
        return totals.count()
      })
      .toBeGreaterThanOrEqual(3)

    const directions = await totals.evaluateAll(
      function readDirections(elements) {
        return elements.map(function readDirection(element) {
          return getComputedStyle(element).direction
        })
      },
    )

    expect(new Set(directions)).toEqual(new Set(['rtl']))
    await page.close()
  }, 30000)

  test('nothing breaks and nothing moves while somebody reads the whole page', async function staysCalm() {
    const page = await site.browser.newPage({ viewport: tallPhone })
    const faults: string[] = []

    page.on('pageerror', function noteFault(fault) {
      faults.push(fault.message)
    })
    await page.goto(`${site.address}/compare`)

    const main = page.getByRole('main')
    const heightBefore = await main.evaluate(function readHeight(element) {
      return element.scrollHeight
    })

    for (const part of await page.locator('.compare-live').all()) {
      await part.evaluate(function scrollThere(element) {
        element.scrollIntoView({ block: 'center' })
      })
      await page.waitForLoadState('networkidle')
    }

    const heightAfter = await main.evaluate(function readHeight(element) {
      return element.scrollHeight
    })

    expect(faults).toEqual([])
    expect(heightAfter).toBe(heightBefore)
    await page.close()
  }, 60000)
}

describe('the comparison with other libraries', describeCompare)
