import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { catalogueEntries } from '../src/docs/catalogue/catalogue.ts'
import { builtFolder, openBuiltSite } from './open-built-site.mjs'

const phone = { width: 390, height: 844 }

// Before each page loaded only its own parts, this was 2,588 KB for all of them.
const MOST_KILOBYTES_OF_SCRIPTS = 680
// The phone at the top of a screen page is a small app of up to 12 screens, and
// it can be used at once. The design page shows a whole studio at work.
const MOST_KILOBYTES_WITH_AN_APP = 880
const SCREEN_PAGE_ENDING = '-screen'

const SCRIPT_START = '<script defer="" src="'
const SCRIPT_FOLDER = '/_expo/static/js/web/'

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

const componentNames = catalogueEntries.map(function readName({ href }) {
  return href.replace('/components/', '')
})

async function listScriptsOfPage(path) {
  const page = await readFile(`${builtFolder}/${path}.html`, 'utf8')
  const [, ...scriptTags] = page.split(SCRIPT_START)

  return scriptTags.map(function readAddress(scriptTag) {
    return scriptTag.split('"')[0]
  })
}

const measuredScripts = new Map()

async function measureSentKilobytes(address) {
  if (measuredScripts.has(address) == false) {
    const script = await readFile(`${builtFolder}${address}`)

    measuredScripts.set(address, gzipSync(script).length / 1024)
  }

  return measuredScripts.get(address)
}

async function measurePage(path) {
  const addresses = await listScriptsOfPage(path)
  let kilobytes = 0

  for (const address of addresses) {
    kilobytes += await measureSentKilobytes(address)
  }

  return { kilobytes, scriptCount: addresses.length }
}

function pickLimit(componentName) {
  if (componentName.endsWith(SCREEN_PAGE_ENDING)) {
    return MOST_KILOBYTES_WITH_AN_APP
  }

  return MOST_KILOBYTES_OF_SCRIPTS
}

// A script is named after the page or the card picture it starts with, and ends with
// letters and numbers that change with every build.
function readScriptName(address) {
  const fileName = address.split('/').at(-1)
  const nameParts = fileName.split('-').slice(0, -1)

  return nameParts.join('-').replace('-card-picture', '')
}

async function openPage(path) {
  const page = await site.browser.newPage({ viewport: phone })
  const loadedNames = []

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

function describePageWeight() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('every component page stays below the limit for its scripts', async function staysLight() {
    const heavyPages = []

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
    ['index', MOST_KILOBYTES_OF_SCRIPTS],
    ['components', MOST_KILOBYTES_OF_SCRIPTS],
    ['why', MOST_KILOBYTES_OF_SCRIPTS],
    ['pricing', MOST_KILOBYTES_OF_SCRIPTS],
    ['getting-started', MOST_KILOBYTES_OF_SCRIPTS],
    ['design', MOST_KILOBYTES_WITH_AN_APP],
  ])(
    'the page %s stays below its limit of %i KB too',
    async function staysLight(path, limit) {
      const { kilobytes, scriptCount } = await measurePage(path)

      expect(scriptCount).toBeGreaterThan(0)
      expect(kilobytes).toBeLessThan(limit)
    },
  )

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
    const { height } = await similar.boundingBox()

    expect(await page.evaluate(countAwakeCardPictures)).toBe(0)

    for (const link of await similar.getByRole('link').all()) {
      await link.scrollIntoViewIfNeeded()
    }
    await expect
      .poll(function countAwake() {
        return page.evaluate(countAwakeCardPictures)
      })
      .toBe(4)
    expect((await similar.boundingBox()).height).toBe(height)
    await page.close()
  }, 30000)

  test('on the next page, a similar component wakes up before it can be seen', async function wakesUpInTime() {
    const { page } = await openPage('/components/button')
    const start = Date.now()
    const say = (text) => console.log(`NOTE ${Date.now() - start} ${text}`)

    page.on('console', (message) => say(`console ${message.text().slice(0, 400)}`))
    page.on('pageerror', (error) => say(`error ${error.message.slice(0, 400)}`))
    page.on('request', (request) => say(`asks ${request.url().slice(-70)}`))
    page.on('requestfailed', (request) => say(`failed ${request.url().slice(-70)}`))
    page.on('requestfinished', (request) => say(`has ${request.url().slice(-70)}`))
    say(`pressed ${await page.evaluate(() => {
      const link = document.querySelector('a[href="/components/slider"]')

      link.click()

      return Object.keys(link).join()
    })}`)
    let last = ''
    const timer = setInterval(async () => {
      const state = await page.evaluate(() => JSON.stringify({
        path: location.pathname,
        moment: document.getElementById('page-turn')?.dataset.moment,
        layer: document.getElementById('page-turn')?.childElementCount,
        isHidden: document.hidden,
        titles: [...document.querySelectorAll('#stage-title')].map((title) =>
          `${title.closest('#page-turn') ? 'picture' : 'page'} ${title.closest('#docs-scroller') ? 'scroller' : ''} ${title.innerText}`),
      })).catch((error) => error.message.slice(0, 80))

      if (state != last) {
        last = state
        say(state)
      }
    }, 100)
    setTimeout(() => clearInterval(timer), 13000)
    await expect
      .poll(function readTitle() {
        return page.locator('#docs-scroller #stage-title').innerText()
      })
      .toBe('Slider')
    await page.evaluate(function stopAboveFirstCard() {
      const scroller = document.getElementById('docs-scroller')
      const cards = document.getElementById('similar-components')
      const { top } = cards.getBoundingClientRect()

      scroller.scrollBy(0, top - window.innerHeight - 100)
    })
    await expect
      .poll(function countAwake() {
        return page.evaluate(countAwakeCardPictures)
      })
      .toBeGreaterThan(0)

    const { y: topOfCards } = await page
      .locator('#similar-components')
      .boundingBox()

    expect(topOfCards).toBeGreaterThan(phone.height)
    await page.close()
  }, 30000)

  test('the way to all components ends once the first of them are there', async function showsFirstCardPictures() {
    const { page } = await openPage('/components/button')

    await page.evaluate(function pressLink() {
      document.querySelector('a[href="/components"]').click()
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
