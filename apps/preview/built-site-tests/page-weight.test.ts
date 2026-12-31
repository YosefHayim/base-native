import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'
import { catalogueEntries } from '../src/docs/catalogue/catalogue.ts'

const phone = { width: 390, height: 844 }

// Before each page loaded only its own parts, this was 2,588 KB for all of them.
const MOST_KILOBYTES_OF_SCRIPTS = 590
// It was 524 KB while it brought all logos and illustrations before it answered.
const MOST_KILOBYTES_OF_FRONT_PAGE = 470
// The phone at the top of a screen page is a small app of up to 12 screens, and
// it can be used at once.
const MOST_KILOBYTES_WITH_AN_APP = 790
const SCREEN_PAGE_ENDING = '-screen'
// The styles of all pages together were 25 KB, in every page.
const MOST_KILOBYTES_OF_STYLES = 15

const STYLES_START = '<style id="react-native-stylesheet">'

const SCRIPT_START = '<script defer="" src="'
const SCRIPT_FOLDER = '/_expo/static/js/web/'

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

const componentNames = catalogueEntries.map(function readName({ href }) {
  return href.replace('/components/', '')
})

async function listScriptsOfPage(path: string) {
  const page = await readFile(`${builtFolder}/${path}.html`, 'utf8')
  const [, ...scriptTags] = page.split(SCRIPT_START)

  return scriptTags.map(function readAddress(scriptTag) {
    const [address] = scriptTag.split('"')

    if (address == undefined) {
      throw new Error(`A script of ${path} has no address`)
    }

    return address
  })
}

const measuredScripts = new Map<string, number>()

async function measureSentKilobytes(address: string) {
  const measuredKilobytes = measuredScripts.get(address)

  if (measuredKilobytes != undefined) {
    return measuredKilobytes
  }

  const script = await readFile(`${builtFolder}${address}`)
  const kilobytes = gzipSync(script).length / 1024

  measuredScripts.set(address, kilobytes)

  return kilobytes
}

async function measurePage(path: string) {
  const addresses = await listScriptsOfPage(path)
  let kilobytes = 0

  for (const address of addresses) {
    kilobytes += await measureSentKilobytes(address)
  }

  return { kilobytes, scriptCount: addresses.length }
}

async function measureStyles(path: string) {
  const page = await readFile(`${builtFolder}/${path}.html`, 'utf8')
  const [, pageFromStyles] = page.split(STYLES_START)

  if (pageFromStyles == undefined) {
    throw new Error(`The page ${path} has no styles`)
  }

  const [styles = ''] = pageFromStyles.split('</style>')

  return gzipSync(styles).length / 1024
}

function pickLimit(componentName: string) {
  if (componentName.endsWith(SCREEN_PAGE_ENDING)) {
    return MOST_KILOBYTES_WITH_AN_APP
  }

  return MOST_KILOBYTES_OF_SCRIPTS
}

// A script is named after the page or the card picture it starts with, and ends with
// letters and numbers that change with every build.
function readScriptName(address: string) {
  const fileName = address.split('/').at(-1)

  if (fileName == undefined) {
    throw new Error(`The script ${address} has no file name`)
  }

  const nameParts = fileName.split('-').slice(0, -1)

  return nameParts.join('-').replace('-card-picture', '')
}

async function openPage(path: string) {
  const page = await site.browser.newPage({ viewport: phone })
  const loadedNames: string[] = []

  page.on('request', function noteScript(request) {
    if (request.url().includes(SCRIPT_FOLDER)) {
      loadedNames.push(readScriptName(request.url()))
    }
  })
  await page.goto(`${site.address}${path}`)
  await page.locator('#page-turn').waitFor({ state: 'attached' })
  // The phone on the stage loads its own page a moment later.
  await page.waitForTimeout(3000)

  return { page, loadedNames }
}

// React leaves its marks on every element that it looks after. A picture from
// the build has none.
function countAwakeCardPictures() {
  const samples = document.querySelectorAll(
    '#similar-components [data-testid=gallery-card-picture] > *',
  )

  return [...samples].filter(function isAwake(sample) {
    return Object.keys(sample).some(function isMark(name) {
      return name.startsWith('__react')
    })
  }).length
}

// Runs in the page. The size and the color of a text come from its styles.
function listPlacesOfTexts() {
  const texts = document.querySelectorAll<HTMLElement>(
    '#docs-scroller #component-page :is(h1, h2, h3)',
  )

  return [...texts].map(function writePlace(text) {
    const { x, width, height } = text.getBoundingClientRect()
    const { color, fontSize } = getComputedStyle(text)

    return [text.textContent, x, width, height, color, fontSize].join(' | ')
  })
}

function describePageWeight() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('every component page stays below the limit for its scripts', async function staysLight() {
    const heavyPages: string[] = []

    for (const componentName of componentNames) {
      const { kilobytes, scriptCount } = await measurePage(
        `components/${componentName}`,
      )

      const limit = pickLimit(componentName)

      if (scriptCount == 0 || kilobytes > limit) {
        heavyPages.push(`${componentName}: ${Math.round(kilobytes)} KB`)
      }
    }

    expect(componentNames.length).toBeGreaterThan(300)
    expect(heavyPages).toEqual([])
  }, 60000)

  test.each([
    ['index', MOST_KILOBYTES_OF_FRONT_PAGE],
    ['components', MOST_KILOBYTES_OF_SCRIPTS],
    ['why', MOST_KILOBYTES_OF_SCRIPTS],
    ['pricing', MOST_KILOBYTES_OF_SCRIPTS],
    ['compare', MOST_KILOBYTES_OF_SCRIPTS],
    ['getting-started', MOST_KILOBYTES_OF_SCRIPTS],
    ['design', MOST_KILOBYTES_OF_SCRIPTS],
  ])(
    'the page %s stays below its limit of %i KB too',
    async function staysLight(path, limit) {
      const { kilobytes, scriptCount } = await measurePage(path)

      expect(scriptCount).toBeGreaterThan(0)
      expect(kilobytes).toBeLessThan(limit)
    },
  )

  test('a page brings the styles of what it shows, not those of all pages', async function bringsOwnStyles() {
    const heavyPages: string[] = []

    for (const componentName of componentNames) {
      const kilobytes = await measureStyles(`components/${componentName}`)

      if (kilobytes > MOST_KILOBYTES_OF_STYLES) {
        heavyPages.push(`${componentName}: ${Math.round(kilobytes)} KB`)
      }
    }

    expect(heavyPages).toEqual([])
  }, 60000)

  // The next page needs styles that the first one came without.
  test('a page looks the same when somebody opens it from another one', async function looksTheSame() {
    const { page } = await openPage('/components/slider')
    const placesOnItsOwn = await page.evaluate(listPlacesOfTexts)

    await page.goto(`${site.address}/components/button`)
    await page.locator('#touchmade-cursors').waitFor({ state: 'attached' })
    await page.evaluate(function pressLink() {
      const link = document.querySelector<HTMLAnchorElement>(
        'a[href="/components/slider"]',
      )

      if (link == null) {
        throw new Error('The page has no link to the slider')
      }

      link.click()
    })

    expect(placesOnItsOwn.length).toBeGreaterThan(5)
    await expect
      .poll(function listPlaces() {
        return page.evaluate(listPlacesOfTexts)
      })
      .toEqual(placesOnItsOwn)
    await page.close()
  }, 30000)

  test.each(['button', 'cart-screen', 'theme-toggle', 'data-table'])(
    'the page of %s loads no script of another component',
    async function loadsOnlyItsOwn(componentName) {
      const { page, loadedNames } = await openPage(
        `/components/${componentName}`,
      )
      const namesOfOthers = loadedNames.filter(function isOther(name) {
        return name != componentName && componentNames.includes(name)
      })

      expect(loadedNames).toContain(componentName)
      expect(namesOfOthers).toEqual([])
      await page.close()
    },
    30000,
  )

  test('a similar component is a picture, and wakes up when somebody comes near', async function wakesUpLate() {
    const { page } = await openPage('/components/button')
    const similar = page.locator('#similar-components')
    const boxBefore = await similar.boundingBox()

    if (boxBefore == null) {
      throw new Error('The similar components cannot be seen')
    }

    const { height } = boxBefore

    expect(await page.evaluate(countAwakeCardPictures)).toBe(0)

    for (const link of await similar.getByRole('link').all()) {
      await link.scrollIntoViewIfNeeded()
    }
    await expect
      .poll(function countAwake() {
        return page.evaluate(countAwakeCardPictures)
      })
      .toBe(4)
    expect((await similar.boundingBox())?.height).toBe(height)
    await page.close()
  }, 30000)

  test('on the next page, a similar component wakes up before it can be seen', async function wakesUpInTime() {
    const { page } = await openPage('/components/button')

    await page.evaluate(function pressLink() {
      const link = document.querySelector<HTMLAnchorElement>(
        'a[href="/components/slider"]',
      )

      if (link == null) {
        throw new Error('The page has no link to the slider')
      }

      link.click()
    })
    await expect
      .poll(function readTitle() {
        return page.locator('#docs-scroller #stage-title').innerText()
      })
      .toBe('Slider')
    await page.evaluate(function stopAboveFirstCard() {
      const scroller = document.getElementById('docs-scroller')
      const cards = document.getElementById('similar-components')

      if (scroller == null || cards == null) {
        throw new Error('The page or its similar components are missing')
      }

      const { top } = cards.getBoundingClientRect()

      scroller.scrollBy(0, top - window.innerHeight - 100)
    })
    await expect
      .poll(function countAwake() {
        return page.evaluate(countAwakeCardPictures)
      })
      .toBeGreaterThan(0)

    const boxOfCards = await page.locator('#similar-components').boundingBox()

    expect(boxOfCards?.y).toBeGreaterThan(phone.height)
    await page.close()
  }, 30000)

  test('the way to all components ends once the first of them are there', async function showsFirstCardPictures() {
    const { page } = await openPage('/components/button')

    await page.evaluate(function pressLink() {
      const link = document.querySelector<HTMLAnchorElement>(
        'a[href="/components"]',
      )

      if (link == null) {
        throw new Error('The page has no link to all components')
      }

      link.click()
    })
    await page.locator('#docs-page #forms').waitFor({ state: 'attached' })

    const emptyCards = await page.evaluate(function countEmptyCards() {
      const samples = [
        ...document.querySelectorAll(
          '#docs-page [data-testid=gallery-card-picture]',
        ),
      ]

      return samples.slice(0, 9).filter(function isEmpty(sample) {
        return sample.childElementCount == 0
      }).length
    })

    expect(emptyCards).toBe(0)
    await page.close()
  }, 30000)
}

describe('what a visitor of a page loads', describePageWeight)
