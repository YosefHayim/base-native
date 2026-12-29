import { Buffer } from 'node:buffer'
import { existsSync, readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { guideLinks } from '../src/docs/shell/docs-groups.ts'
import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { listBuiltPages } from './built-pages.mjs'
import { builtFolder, openBuiltSite } from './open-built-site.mjs'

const NOINDEX_START = '<meta name="robots" content="noindex"'

const OLD_ADDRESSES = [
  '/components/sonner',
  '/components/bottom-sheet',
  '/components/drawer',
  '/components/sortable-table',
  '/components/card-header',
  '/components/badge-group',
  '/theme',
]

const WINDOW_ADDRESSES = [
  '/preview-room',
  '/link-picture',
  '/waiting-list',
  '/+not-found',
  '/404',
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

// A search result cuts off what is longer.
const LONGEST_TITLE = 65
const LONGEST_DESCRIPTION = 160
const SHORTEST_DESCRIPTION = 60

// https://developers.google.com/search/docs/crawling-indexing/googlebot
const GOOGLE_READS_BYTES = 2_000_000

// Four windows read the pages at the same time.
const WINDOW_NUMBERS = [0, 1, 2, 3]

let site
let builtPages
let searchPages

// Runs in the browser, without the scripts of the page.
function readPage() {
  const description = document.querySelector('meta[name="description"]')
  const mainAddress = document.querySelector('link[rel="canonical"]')
  const mainHeadings = [...document.querySelectorAll('h1')]
  const links = [...document.querySelectorAll('a[href^="/"]')]

  return {
    title: document.title,
    description: description.content,
    mainAddress: mainAddress.href,
    mainHeadings: mainHeadings.map(function readHeading(heading) {
      return heading.textContent
    }),
    linkedPaths: links.map(function readPath(link) {
      return link.pathname
    }),
  }
}

// The tests read words and links, so pictures, fonts and styles can stay away.
async function loadOnlyThePage(route) {
  if (route.request().resourceType() == 'document') {
    await route.continue()
    return
  }

  await route.abort()
}

async function readSomePages(context, addresses) {
  const page = await context.newPage()
  const readPages = []

  for (const address of addresses) {
    const answer = await page.goto(address.replace(siteUrl, site.address))
    const words = await page.evaluate(readPage)

    readPages.push({
      ...words,
      address,
      status: answer.status(),
      html: await answer.text(),
    })
  }

  return readPages
}

async function readSearchPages() {
  const context = await site.browser.newContext({ javaScriptEnabled: false })
  await context.route('**/*', loadOnlyThePage)

  const addresses = listSitemapAddresses()

  const windows = WINDOW_NUMBERS.map(function readItsShare(windowNumber) {
    const itsAddresses = addresses.filter(function isItsTurn(_address, place) {
      return place % WINDOW_NUMBERS.length == windowNumber
    })

    return readSomePages(context, itsAddresses)
  })

  const pagesOfEachWindow = await Promise.all(windows)

  await context.close()

  return pagesOfEachWindow.flat()
}

async function openSite() {
  site = await openBuiltSite()
  builtPages = await listBuiltPages()
  searchPages = await readSearchPages()
}

function listRepeated(texts) {
  return texts.filter(function isRepeated(text, place) {
    return texts.indexOf(text) != place
  })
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
  return WINDOW_ADDRESSES.includes(address)
}

// A guide has a text of its own, so there the overview leads to that text.
function writeOverviewAddress(address) {
  const isGuide = guideLinks.some(function isSamePage({ href }) {
    return address == `${siteUrl}${href}`
  })

  if (isGuide) {
    return `${address}.md`
  }

  return address
}

function describeSearchEngines() {
  beforeAll(openSite, 240_000)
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

  test('every address of the sitemap answers, may be shown in search and is the main address of its page', function answersEveryAddress() {
    for (const page of searchPages) {
      expect(page.status, page.address).toBe(200)
      expect(page.html, page.address).not.toContain(NOINDEX_START)
      expect(page.mainAddress).toBe(page.address)
    }
  })

  test('every page has one main heading and a title of its own that is not cut off', function namesItself() {
    const titles = searchPages.map(function readTitle(page) {
      return page.title
    })

    expect(listRepeated(titles)).toEqual([])

    for (const page of searchPages) {
      expect(page.mainHeadings, page.address).toHaveLength(1)
      expect(page.title.length, page.title).toBeLessThanOrEqual(LONGEST_TITLE)
    }
  })

  test('every page has a description of its own that is not cut off', function describesItself() {
    const descriptions = searchPages.map(function readDescription(page) {
      return page.description
    })

    expect(listRepeated(descriptions)).toEqual([])

    for (const { address, description } of searchPages) {
      expect(description.length, address).toBeGreaterThan(SHORTEST_DESCRIPTION)
      expect(description.length, address).toBeLessThanOrEqual(
        LONGEST_DESCRIPTION,
      )
    }
  })

  test('another page links to every page', function linksToEveryPage() {
    for (const { address } of searchPages) {
      const path = address.replace(siteUrl, '')

      const linkingPages = searchPages.filter(function linksThere(page) {
        return page.address != address && page.linkedPaths.includes(path)
      })

      expect(linkingPages.length, address).toBeGreaterThan(0)
    }
  })

  test('no link of the site leads nowhere or to an old address', function linksToRealPages() {
    const builtAddresses = builtPages.map(function readAddress(page) {
      return page.address
    })

    for (const { address, linkedPaths } of searchPages) {
      const lostPaths = linkedPaths.filter(function leadsNowhere(path) {
        return (
          OLD_ADDRESSES.includes(path) ||
          (builtAddresses.includes(path) == false &&
            existsSync(`${builtFolder}${path}`) == false)
        )
      })

      expect(lostPaths, address).toEqual([])
    }
  })

  test('Google reads every page to its end', function staysReadable() {
    for (const { address, html } of searchPages) {
      expect(Buffer.byteLength(html), address).toBeLessThan(GOOGLE_READS_BYTES)
    }
  })

  test('whoever reads a page without scripts sees its email addresses', function showsEmails() {
    for (const { address, html } of searchPages) {
      const [, afterStart] = html.split('<!--email_off-->')
      const [untouchedPart] = afterStart.split('<!--/email_off-->')

      expect(untouchedPart, address).toContain('<body')
      expect(untouchedPart, address).toContain('</body>')
    }
  })

  test('the overview for assistants leads to every page', function leadsToEveryPage() {
    const overview = readBuiltFile('llms.txt')

    const otherPages = searchPages.filter(function isOtherPage({ address }) {
      const path = address.replace(siteUrl, '')

      return path != '/' && path.startsWith('/components') == false
    })

    expect(otherPages.length).toBeGreaterThan(0)

    for (const { address, description } of otherPages) {
      expect(overview).toContain(
        `](${writeOverviewAddress(address)}): ${description}`,
      )
    }
  })

  test('the windows inside the site stay out of search', function hidesWindows() {
    const windows = builtPages.filter(function isWindow({ address }) {
      return isWindowInsideTheSite(address)
    })

    expect(windows).toHaveLength(WINDOW_ADDRESSES.length)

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
