import type { BrowserContextOptions } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

interface PersonWithOwnCursors {
  name: string
  settings: BrowserContextOptions
}

const windows = [
  { name: 'a desktop', width: 1588, height: 900, isDrawer: false },
  { name: 'a tablet', width: 1000, height: 800, isDrawer: true },
  { name: 'a phone', width: 390, height: 844, isDrawer: true },
]

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openPage(browserSettings: BrowserContextOptions) {
  const context = await site.browser.newContext(browserSettings)
  const page = await context.newPage()

  await page.goto(`${site.address}/components/button`, { waitUntil: 'load' })
  // The cursors come once the page is alive.
  await page.waitForSelector('#touchmade-cursors', { state: 'attached' })

  return page
}

// Where the open group has its sign and its name, and where all its entries have
// theirs. A group without a sign of its own begins with its arrow.
function readRhythm() {
  function readEdges(element: Element) {
    const { left, top, bottom, width } = element.getBoundingClientRect()

    return { left, top, bottom, middle: left + width / 2, width }
  }

  const link = document.querySelector('#docs-list a[aria-current]')
  const group = link?.closest('[role=group]')
  const title = group?.previousElementSibling

  if (group == null || title == null) {
    throw new Error('The open page is in no group with a title')
  }

  const links = [...group.querySelectorAll('a')]
  const shownParts = [...title.children].filter(function isShown(part) {
    return part.checkVisibility()
  })
  const [groupSign, groupName] = shownParts.slice(-3)

  if (groupSign == undefined || groupName == undefined) {
    throw new Error('The open group shows no sign and name')
  }

  return {
    groupSign: readEdges(groupSign),
    groupName: readEdges(groupName),
    entries: links.map(function readEntry(entry) {
      const signs = entry.querySelectorAll('svg')
      const [firstSign] = signs
      const label = entry.lastElementChild

      if (firstSign == undefined || label == null) {
        throw new Error(`The entry ${entry.textContent} has no sign or name`)
      }

      return {
        name: entry.textContent,
        signCount: signs.length,
        sign: readEdges(firstSign),
        label: readEdges(label),
        plate: readEdges(entry),
        hasWholeName: label.scrollWidth <= label.clientWidth,
      }
    }),
  }
}

function readCursor(element: Element) {
  return getComputedStyle(element).cursor
}

function readBarWidth(element: Element) {
  return getComputedStyle(element, '::-webkit-scrollbar').width
}

beforeAll(openSite, 60_000)
afterAll(closeSite)

describe('the list of components', { timeout: 30_000 }, () => {
  for (const { name, width, height, isDrawer } of windows) {
    test(`every entry has one sign of the same size on ${name}`, async () => {
      const page = await openPage({ viewport: { width, height } })

      if (isDrawer) {
        await page.locator('#docs-menu-button').getByRole('button').click()
        // The list opens once its script is there, and then slides in.
        await page.locator('#docs-list').waitFor({ state: 'visible' })
        await page.waitForTimeout(500)
      }

      const { groupSign, groupName, entries } = await page.evaluate(readRhythm)

      expect(entries.length).toBeGreaterThan(15)

      for (const [position, entry] of entries.entries()) {
        const { signCount, sign, label, plate, hasWholeName } = entry

        expect(signCount, entry.name).toBe(1)
        expect(hasWholeName, entry.name).toBe(true)
        expect(sign.width).toBe(20)
        expect(plate.bottom - plate.top).toBe(32)
        expect(Math.abs(sign.middle - groupSign.middle)).toBeLessThan(0.6)
        expect(Math.abs(label.left - groupName.left)).toBeLessThan(0.6)

        // Only the first entry has none above it.
        const entryAbove = entries[position - 1]

        if (entryAbove != undefined) {
          expect(plate.top - entryAbove.plate.bottom).toBe(3)
        }
      }

      await page.context().close()
    })
  }

  test('a folded group draws no signs', async () => {
    const page = await openPage({ viewport: { width: 1440, height: 900 } })
    const signCount = await page.locator('#docs-list a svg').count()
    const linkCount = await page.locator('#docs-list a').count()

    expect(linkCount).toBeGreaterThan(300)
    expect(signCount).toBeLessThan(40)
    await page.context().close()
  })
})

describe('the cursors', { timeout: 30_000 }, () => {
  test('each place has the cursor of what somebody can do there', async () => {
    const page = await openPage({ viewport: { width: 1440, height: 900 } })

    async function readCursorOf(selector: string) {
      const place = page.locator(selector).first()
      let cursor = ''

      // A part that wakes up is drawn once more, and the old one has no cursor.
      // So the cursor that was waited for is kept, and not read a second time.
      await expect
        .poll(async function readCursorNow() {
          cursor = await place.evaluate(readCursor)

          return cursor
        })
        .toContain('image-set(')

      return cursor.split(', ').at(-1)
    }

    expect(await readCursorOf('html')).toBe('default')
    expect(await readCursorOf('#docs-list a')).toBe('pointer')
    expect(await readCursorOf('#docs-list a > :last-child')).toBe('pointer')
    expect(await readCursorOf('#docs-list-filter')).toBe('text')
    expect(await readCursorOf('#stage-description')).toBe('text')

    await page.goto(`${site.address}/components/slider`)
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })
    expect(await readCursorOf('#examples [role=slider]')).toBe('grab')
    expect(
      await readCursorOf('#examples [role=slider][aria-disabled=true]'),
    ).toBe('not-allowed')

    await page.context().close()
  })

  // One test for each page: together they were too slow for GitHub's computers.
  for (const name of ['data-table', 'event-calendar', 'price-range']) {
    test(`no part of ${name} falls back to a cursor of the system`, async () => {
      function countSystemCursors() {
        const parts = [...document.querySelectorAll('body *')]

        return parts.filter(function hasSystemCursor(part) {
          const { cursor } = getComputedStyle(part)

          return part.checkVisibility() && cursor.includes('url(') == false
        }).length
      }

      const page = await openPage({ viewport: { width: 1440, height: 900 } })

      await page.goto(`${site.address}/components/${name}`)
      await page.waitForSelector('#touchmade-cursors', { state: 'attached' })
      expect(await page.evaluate(countSystemCursors)).toBe(0)
      await page.context().close()
    })
  }

  const peopleWithOwnCursors: PersonWithOwnCursors[] = [
    { name: 'more contrast', settings: { contrast: 'more' } },
    { name: 'forced colors', settings: { forcedColors: 'active' } },
    { name: 'a finger', settings: { hasTouch: true, isMobile: true } },
  ]

  for (const { name, settings } of peopleWithOwnCursors) {
    test(`somebody with ${name} keeps the cursors of the system`, async () => {
      const page = await openPage(settings)
      const root = page.locator('html')

      expect(await root.evaluate(readCursor)).toBe('auto')
      await page.context().close()
    })
  }
})

describe('the scrollbars', { timeout: 30_000 }, () => {
  test('a mouse gets a thin bar with 12 pixels to grab', async () => {
    const page = await openPage({ viewport: { width: 1440, height: 900 } })

    for (const area of ['#docs-list-groups', '#usage [data-testid]']) {
      const width = await page.locator(area).first().evaluate(readBarWidth)

      expect(width, area).toBe('12px')
    }

    await page.context().close()
  })

  test('a finger and forced colors keep the bar of the system', async () => {
    const peopleWithOwnBar: BrowserContextOptions[] = [
      { forcedColors: 'active' },
      { hasTouch: true, isMobile: true },
    ]

    for (const settings of peopleWithOwnBar) {
      const page = await openPage(settings)
      const list = page.locator('#docs-list-groups')

      expect(await list.evaluate(readBarWidth)).not.toBe('12px')
      await page.context().close()
    }
  })
})
