import { existsSync, readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { siteUrl } from '../src/docs/docs-urls.ts'
import { listBuiltPages } from './built-pages.mjs'
import { builtFolder, openBuiltSite } from './open-built-site.mjs'

const NOINDEX_START = '<meta name="robots" content="noindex"'

const OLD_ADDRESSES = [
  '/components/sonner',
  '/components/bottom-sheet',
  '/components/drawer',
  '/components/sortable-table',
  '/theme',
]

const WELCOME_CRAWLERS = [
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'GPTBot',
  'Claude-SearchBot',
  'Claude-User',
  'ClaudeBot',
  'PerplexityBot',
  'Perplexity-User',
  'Applebot',
  'Applebot-Extended',
]

let site
let builtPages

async function openSite() {
  site = await openBuiltSite()
  builtPages = await listBuiltPages()
}

async function closeSite() {
  await site.close()
}

function readBuiltFile(fileName) {
  return readFileSync(`${builtFolder}/${fileName}`, 'utf8')
}

function listSitemapAddresses() {
  const [, ...entries] = readBuiltFile('sitemap.xml').split('<loc>')

  return entries.map(function readAddress(entry) {
    return entry.split('</loc>')[0]
  })
}

// The router also saves each page once more below the name of its folder, such
// as (docs), and /components/ is the same page as /components. Those copies
// name the real page as their main address.
function isCopy(address) {
  return address.startsWith('/(') || address == '/components/'
}

function isWindowInsideTheSite(address) {
  return (
    address.startsWith('/preview/') ||
    address == '/preview-room' ||
    address == '/link-picture' ||
    address == '/+not-found' ||
    address == '/404'
  )
}

function describeSearchEngines() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('the sitemap names every page of the site, and nothing else', function namesEveryPage() {
    const pagesForVisitors = builtPages.filter(function isForVisitors({
      address,
    }) {
      return (
        isCopy(address) == false &&
        isWindowInsideTheSite(address) == false &&
        OLD_ADDRESSES.includes(address) == false
      )
    })
    const expectedAddresses = pagesForVisitors.map(function writeFullAddress({
      address,
    }) {
      return `${siteUrl}${address}`
    })

    expect(listSitemapAddresses().sort()).toEqual(expectedAddresses.sort())
  })

  test('every address of the sitemap answers and may be shown in search', async function answersEveryAddress() {
    for (const address of listSitemapAddresses()) {
      const answer = await fetch(address.replace(siteUrl, site.address))
      const html = await answer.text()

      expect(answer.status, address).toBe(200)
      expect(html, address).not.toContain(NOINDEX_START)
    }
  }, 60_000)

  test('the windows inside the site stay out of search', function hidesWindows() {
    const windows = builtPages.filter(function isWindow({ address }) {
      return isWindowInsideTheSite(address)
    })

    expect(windows.length).toBeGreaterThan(300)

    for (const { address, fileName } of windows) {
      expect(readBuiltFile(fileName), address).toContain(NOINDEX_START)
    }
  })

  test('robots.txt welcomes everybody by name, blocks nothing and names the sitemap', function welcomesCrawlers() {
    const lines = readBuiltFile('robots.txt').split('\n')

    for (const crawler of WELCOME_CRAWLERS) {
      expect(lines).toContain(`User-agent: ${crawler}`)
    }

    const blockedPaths = lines.filter(function blocksPath(line) {
      return line.startsWith('Disallow')
    })

    expect(blockedPaths).toEqual([])
    expect(lines).toContain(`Sitemap: ${siteUrl}/sitemap.xml`)
    expect(existsSync(`${builtFolder}/sitemap.xml`)).toBe(true)
  })
}

describe('what search engines and assistants may read', describeSearchEngines)
