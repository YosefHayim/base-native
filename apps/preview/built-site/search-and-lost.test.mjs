import { existsSync, readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { builtFolder, openBuiltSite } from './open-built-site.mjs'

const movedAddresses = [
  { from: '/components/sonner', to: '/components/toast' },
  { from: '/components/bottom-sheet', to: '/components/sheet' },
  { from: '/components/drawer', to: '/components/sheet' },
  { from: '/components/sortable-table', to: '/components/data-table' },
  { from: '/components/card-header', to: '/components/profile-header' },
  { from: '/components/badge-group', to: '/components/badge-link' },
  { from: '/theme', to: '/design' },
]

const namedPages = [
  { file: 'index', address: '/' },
  { file: 'design', address: '/design' },
  { file: 'getting-started', address: '/getting-started' },
  { file: 'components/index', address: '/components' },
  { file: 'components/tooltip', address: '/components/tooltip' },
]

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function readBuiltPage(file) {
  return readFileSync(`${builtFolder}/${file}.html`, 'utf8')
}

function describeSearchAndLostVisitors() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(movedAddresses)(
    '$from moves on to $to without scripts',
    async function movesWithoutScripts({ from, to }) {
      const context = await site.browser.newContext({
        javaScriptEnabled: false,
      })
      const page = await context.newPage()

      await page.goto(`${site.address}${from}`)
      await page.waitForURL(`${site.address}${to}`)

      expect(page.url()).toBe(`${site.address}${to}`)
    },
    30000,
  )

  test('a wrong address shows a Touchmade page with a way back and still answers 404', async function showsTheWayBack() {
    const page = await site.browser.newPage()

    const answer = await page.goto(`${site.address}/components/no-such-control`)
    const wayBack = page.getByRole('link', { name: 'See all components' })
    await wayBack.click()
    await page.waitForURL(`${site.address}/components`)

    expect(answer.status()).toBe(404)
  }, 30000)

  test.each(namedPages)(
    '$address names its main address',
    function namesMainAddress({ file, address }) {
      const html = readBuiltPage(file)

      expect(html).toContain(`rel="canonical" href="${siteUrl}${address}"`)
    },
  )

  test('the description says what the control does', function describesTheControl() {
    const html = readBuiltPage('components/tooltip')

    expect(html).toContain(
      'name="description" content="A short note that appears beside a trigger',
    )
  })

  test('has no page that lists every route', function hasNoSitemapPage() {
    expect(existsSync(`${builtFolder}/_sitemap.html`)).toBe(false)
  })
}

describe('search results and lost visitors', describeSearchAndLostVisitors)
