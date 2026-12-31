import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import { priceList } from '../build-steps/price-paragraphs.ts'

const phone = { width: 390, height: 844 }
const PRICES_LINK = 'a[href="/compare#library-prices"]'

const { libraryRows, templateRows, freeLibraries, checkedOn } = priceList

let site: BuiltSite
let page: Page

async function openSite() {
  site = await openBuiltSite()

  const context = await site.browser.newContext({
    javaScriptEnabled: false,
    viewport: phone,
  })

  page = await context.newPage()
}

async function closeSite() {
  await site.close()
}

// Every row as its name, its price once, and the page where that was read.
async function readShownPrices() {
  const rows = page.locator('.price-table tr:has(td)')

  return rows.evaluateAll(function readRows(shownRows) {
    return shownRows.map(function readRow(row) {
      const name = row.querySelector('th')?.firstChild?.textContent
      const price = row.querySelector('td a')

      return [name, price?.textContent, price?.getAttribute('href')]
    })
  })
}

function describePrices() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('without scripts, Compare shows what every library costs and which ones are free', async function showsAllPrices() {
    await page.goto(`${site.address}/compare`)

    const expectedPrices = [...libraryRows, ...templateRows].map(
      function readRow({ name, once, source }) {
        return [name, once, source]
      },
    )
    const freeNames = await page.locator('#compare-free a').allTextContents()

    expect(await readShownPrices()).toEqual(expectedPrices)
    expect(await page.locator('.price-table').innerText()).toContain(checkedOn)
    expect(freeNames).toEqual(
      freeLibraries.map(function readName({ name }) {
        return name
      }),
    )
  })

  test('without scripts, Pricing shows the libraries that sell something, and leads to the rest', async function showsPaidOnes() {
    await page.goto(`${site.address}/pricing`)

    expect(await readShownPrices()).toEqual(
      libraryRows.map(function readRow({ name, once, source }) {
        return [name, once, source]
      }),
    )
    expect(await page.locator(PRICES_LINK).isVisible()).toBe(true)
  })

  test('the front page leads to the prices', async function leadsThere() {
    await page.goto(site.address)

    expect(await page.locator(PRICES_LINK).count()).toBe(1)

    await page.goto(`${site.address}/compare#library-prices`)

    const place = await page.locator('#library-prices').boundingBox()

    expect(place?.y).toBeLessThan(phone.height)
  })

  test.each(['/compare', '/pricing'])(
    'on %s, the ring of the keyboard is as readable as the words of our own row',
    async function showsRing(address) {
      await page.goto(`${site.address}${address}`)

      const ourPrice = page.locator('.price-table [data-ours=true] a')

      await ourPrice.focus()

      const { ring, words } = await ourPrice.evaluate(
        function readColors(link) {
          const { outlineColor, color } = getComputedStyle(link)

          return { ring: outlineColor, words: color }
        },
      )

      expect(ring).toBe(words)
    },
  )

  test.each([320, 390, 768, 1440])(
    'at %i wide, no price is cut off at the side, also from right to left',
    async function fits(width) {
      await page.setViewportSize({ width, height: 900 })

      for (const address of ['/compare', '/pricing']) {
        await page.goto(`${site.address}${address}`)

        for (const direction of ['ltr', 'rtl']) {
          const cutOffTexts = await page
            .locator('.price-table')
            .evaluate(function listCutOff(table, pageDirection) {
              document.documentElement.dir = pageDirection

              return [...table.querySelectorAll('th,td')]
                .filter(function isCutOff(cell) {
                  const { left, right } = cell.getBoundingClientRect()

                  return (
                    left < 0 ||
                    right > window.innerWidth ||
                    cell.scrollWidth > cell.clientWidth
                  )
                })
                .map(function readText(cell) {
                  return cell.textContent
                })
            }, direction)

          expect(cutOffTexts, `${address} ${direction}`).toEqual([])
        }
      }
    },
  )
}

describe('the prices of other libraries', { timeout: 60_000 }, describePrices)
