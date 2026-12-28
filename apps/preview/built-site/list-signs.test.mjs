import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const windows = [
  { name: 'a desktop', width: 1588, height: 900, isDrawer: false },
  { name: 'a tablet', width: 1000, height: 800, isDrawer: true },
  { name: 'a phone', width: 390, height: 844, isDrawer: true },
]

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openPage(browserSettings) {
  const context = await site.browser.newContext(browserSettings)
  const page = await context.newPage()

  await page.goto(`${site.address}/components/button`, { waitUntil: 'load' })
  // The cursors come once the page is alive.
  await page.waitForSelector('#touchmade-cursors', { state: 'attached' })

  return page
}

// Where the arrow and the name of the open group stand, and the sign and the
// name of all its entries.
function readRhythm() {
  function readEdges(element) {
    const { left, top, bottom, width } = element.getBoundingClientRect()

    return { left, top, bottom, middle: left + width / 2, width }
  }

  const link = document.querySelector('#docs-list a[aria-current]')
  const group = link.closest('[role=group]')
  const title = group.previousElementSibling
  const links = [...group.querySelectorAll('a')]

  return {
    arrow: readEdges(title.querySelector('[data-testid=group-arrow]')),
    groupName: readEdges(title.children[1]),
    entries: links.map(function readEntry(entry) {
      const signs = entry.querySelectorAll('svg')

      return {
        name: entry.textContent,
        signCount: signs.length,
        sign: readEdges(signs[0]),
        label: readEdges(entry.lastElementChild),
        plate: readEdges(entry),
        hasWholeName:
          entry.lastElementChild.scrollWidth <=
          entry.lastElementChild.clientWidth,
      }
    }),
  }
}

function readCursor(element) {
  return getComputedStyle(element).cursor
}

function readBarWidth(element) {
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
        await page.waitForTimeout(500)
      }

      const { arrow, groupName, entries } = await page.evaluate(readRhythm)

      expect(entries.length).toBeGreaterThan(15)

      for (const [position, entry] of entries.entries()) {
        const { signCount, sign, label, plate, hasWholeName } = entry

        expect(signCount, entry.name).toBe(1)
        expect(hasWholeName, entry.name).toBe(true)
        expect(sign.width).toBe(20)
        expect(plate.bottom - plate.top).toBe(32)
        // Signs stand below the arrow, and names below the name of the group.
        expect(Math.abs(sign.middle - arrow.middle)).toBeLessThan(0.6)
        expect(Math.abs(label.left - groupName.left)).toBeLessThan(0.6)

        if (position > 0) {
          expect(plate.top - entries[position - 1].plate.bottom).toBe(3)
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

    async function readCursorOf(selector) {
      const cursor = await page.locator(selector).first().evaluate(readCursor)

      expect(cursor).toContain('image-set(')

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

  test('no part of a component falls back to a cursor of the system', async () => {
    function countSystemCursors() {
      const parts = [...document.querySelectorAll('body *')]

      return parts.filter(function hasSystemCursor(part) {
        const { cursor } = getComputedStyle(part)

        return part.checkVisibility() && cursor.includes('url(') == false
      }).length
    }

    const page = await openPage({ viewport: { width: 1440, height: 900 } })

    for (const name of ['data-table', 'event-calendar', 'price-range']) {
      await page.goto(`${site.address}/components/${name}`)
      await page.waitForSelector('#touchmade-cursors', { state: 'attached' })
      expect(await page.evaluate(countSystemCursors), name).toBe(0)
    }

    await page.context().close()
  })

  const peopleWithOwnCursors = [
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
    const peopleWithOwnBar = [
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
