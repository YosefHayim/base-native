import { readdirSync, readFileSync } from 'node:fs'
import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'
import { legalFacts } from '../src/legal/facts.ts'

const legalPages = [
  { path: '/terms', title: 'Terms' },
  { path: '/license', title: 'License' },
  { path: '/refunds', title: 'Refunds' },
  { path: '/privacy', title: 'Privacy' },
]

// The build keeps every page of the website here. The other pages are screens
// inside a drawn phone and old addresses that lead to a new one.
const websiteFolder = `${builtFolder}/(docs)`

// Only the preview card of the list opens it, and nobody reads it as a page.
const PAGES_IN_WINDOWS = ['preview-room.html', 'on-device.html']

let site: BuiltSite
let page: Page

beforeAll(async function openSite() {
  site = await openBuiltSite()
  page = await site.browser.newPage()
})

afterAll(async function closeSite() {
  await site.close()
})

function listPagesOfWebsite() {
  const builtFiles = readdirSync(websiteFolder, {
    recursive: true,
    encoding: 'utf8',
  })

  return builtFiles.filter(function isPage(file) {
    return file.endsWith('.html') && PAGES_IN_WINDOWS.includes(file) == false
  })
}

describe('the legal pages', { timeout: 60_000 }, () => {
  test('every page of the website links to all four in its footer', () => {
    const websitePages = listPagesOfWebsite()

    expect(websitePages.length).toBeGreaterThan(300)

    for (const file of websitePages) {
      const builtPage = readFileSync(`${websiteFolder}/${file}`, 'utf8')
      const footer = builtPage.split('id="docs-footer"').at(1)

      expect(footer, file).toBeDefined()

      for (const { path } of legalPages) {
        expect(footer, file).toContain(`href="${path}"`)
      }
    }
  })

  test.each(legalPages)(
    '$path has one title, headings in order, and names the seller',
    async ({ path, title }) => {
      await page.goto(`${site.address}${path}`)

      const main = page.getByRole('main')
      const levels = await main
        .getByRole('heading')
        .evaluateAll(function readLevels(headings) {
          return headings.map(function readLevel(heading) {
            return heading.tagName
          })
        })

      expect(await main.getByRole('heading', { level: 1 }).innerText()).toBe(
        title,
      )
      expect(levels[0]).toBe('H1')
      expect(new Set(levels.slice(1))).toEqual(new Set(['H2']))

      const text = await main.innerText()

      expect(text).toContain(legalFacts.sellerName)
      expect(text).toContain(legalFacts.sellerCountry)
      expect(text).toContain(legalFacts.officeAddress)
      expect(text).toContain(legalFacts.email)
      expect(text).toContain('Last changed on ')
      expect(text).not.toContain('{')
    },
  )

  test.skipIf(legalFacts.officeAddress != '').each(legalPages)(
    '$path names no street while there is no office',
    async ({ path }) => {
      await page.goto(`${site.address}${path}`)

      const main = page.getByRole('main')
      const text = await main.innerText()

      expect(await main.getByText('Address', { exact: true }).count()).toBe(0)
      expect(text).not.toContain('Street')
    },
  )
})
