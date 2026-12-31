import { Buffer } from 'node:buffer'
import { existsSync, readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import { listBuiltPages } from '../build-steps/built-pages.ts'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'
import { readPagesWithoutScripts } from '../build-steps/read-pages.ts'
import { siteUrl } from '../src/docs/shell/docs-urls.ts'

const NOINDEX_START = '<meta name="robots" content="noindex"'

const WINDOW_ADDRESSES = [
  '/preview-room',
  '/on-device',
  '/link-picture',
  '/waiting-list',
  '/thank-you',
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

// The brand icon in the browser tab and on a phone's home screen.
const ICON_ADDRESSES = [
  '/favicon.ico?v=2',
  '/tab-icon.svg',
  '/apple-touch-icon.png',
]

// A search result cuts off what is longer.
const LONGEST_TITLE = 65
const LONGEST_DESCRIPTION = 160
const SHORTEST_DESCRIPTION = 60

// https://developers.google.com/search/docs/crawling-indexing/googlebot
const GOOGLE_READS_BYTES = 2_000_000

let site: BuiltSite
let builtPages: Awaited<ReturnType<typeof listBuiltPages>>
let searchPages: Awaited<ReturnType<typeof readSearchPages>>

// Runs in the browser, without the scripts of the page.
function readPage() {
  const description = document.querySelector<HTMLMetaElement>(
    'meta[name="description"]',
  )
  const mainAddress = document.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  )
  const mainHeadings = [...document.querySelectorAll('h1')]
  const links = [
    ...document.querySelectorAll<HTMLAnchorElement>('a[href^="/"]'),
  ]
  // What WhatsApp, Slack and X show of a shared link. A tag that is missing or
  // there twice shows in this list.
  const shareTags = document.querySelectorAll<HTMLMetaElement>(
    'meta[property="og:title"], meta[property="og:url"], meta[property="og:image"], meta[name="twitter:card"]',
  )

  if (description == null || mainAddress == null) {
    throw new Error('The page has no description or no main address')
  }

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
    sharedWords: [...shareTags].map(function readTag(tag) {
      return tag.content
    }),
  }
}

async function readSearchPages() {
  const paths = listSitemapAddresses().map(function readPath(address) {
    return address.replace(siteUrl, '')
  })
  const pages = await readPagesWithoutScripts({ site, paths, readPage })

  return pages.map(function addFullAddress(page) {
    return { ...page, address: `${siteUrl}${page.path}` }
  })
}

async function openSite() {
  site = await openBuiltSite()
  builtPages = await listBuiltPages()
  searchPages = await readSearchPages()
}

function listRepeated(texts: string[]) {
  return texts.filter(function isRepeated(text, place) {
    return texts.indexOf(text) != place
  })
}

async function closeSite() {
  await site.close()
}

function readBuiltFile(fileName: string) {
  return readFileSync(`${builtFolder}/${fileName}`, 'utf8')
}

function listSitemapAddresses() {
  const [, ...entries] = readBuiltFile('sitemap.xml').split('<loc>')

  return entries.map(function readAddress(entry) {
    const [address] = entry.split('</loc>')

    if (address == undefined) {
      throw new Error('The sitemap has an entry without an address')
    }

    return address
  })
}

// The router also saves each page once more below the name of its folder, such
// as (docs), and /components/ is the same page as /components. Those copies
// name the real page as their main address.
function isCopy(address: string) {
  return address.startsWith('/(') || address == '/components/'
}

function isWindowInsideTheSite(address: string) {
  return WINDOW_ADDRESSES.includes(address)
}

// Every component and the comparison have a picture of their own, and the other
// pages share one.
function namePicture(path: string) {
  if (path.startsWith('/components/')) {
    return path.replace('/components/', '')
  }

  if (path == '/compare') {
    return 'compare'
  }

  return 'site'
}

function describeSearchEngines() {
  beforeAll(openSite, 240_000)
  afterAll(closeSite)

  test('the sitemap names every page of the site, and nothing else', function namesEveryPage() {
    const pagesForVisitors = builtPages.filter(function isForVisitors({
      address,
    }) {
      return isCopy(address) == false && isWindowInsideTheSite(address) == false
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
      expect(page.title, page.address).not.toBe('')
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

  test('every page shows the brand icon in the tab and on the home screen', function showsTheIcon() {
    for (const iconAddress of ICON_ADDRESSES) {
      const [filePath] = iconAddress.split('?')

      expect(existsSync(`${builtFolder}${filePath}`), iconAddress).toBe(true)

      for (const { address, html } of searchPages) {
        expect(html, address).toContain(`href="${iconAddress}"`)
      }
    }
  })

  test('emails that are already sent still find the icon', function keepsTheEmailIcon() {
    // The emails of our server show this address above their text.
    expect(existsSync(`${builtFolder}/favicon.png`)).toBe(true)
  })

  test('every shared page shows its title, its full address and its own picture', function showsAPicture() {
    for (const { address, path, sharedWords } of searchPages) {
      const [title, ...otherWords] = sharedWords

      expect(title, address).not.toBe('')
      expect(otherWords, address).toEqual([
        address,
        `${siteUrl}/pictures/${namePicture(path)}.jpg`,
        'summary_large_image',
      ])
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
          builtAddresses.includes(path) == false &&
          existsSync(`${builtFolder}${path}`) == false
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

      if (afterStart == undefined) {
        throw new Error(`${address} never tells to leave its emails alone`)
      }

      const [untouchedPart] = afterStart.split('<!--/email_off-->')

      expect(untouchedPart, address).toContain('<body')
      expect(untouchedPart, address).toContain('</body>')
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

describe('what search engines and shared links show', describeSearchEngines)
