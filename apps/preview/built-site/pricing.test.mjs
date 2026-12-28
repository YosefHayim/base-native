import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { siteUrl } from '../src/docs/docs-urls.ts'
import { legalFacts } from '../src/legal/facts.ts'
import { PROJECT_KEY } from '../src/statistics/settings.ts'
import { builtFolder, openBuiltSite } from './open-built-site.mjs'

const laptop = { width: 1440, height: 900 }
const shortPhone = { width: 390, height: 664 }
const tallPhone = { width: 390, height: 844 }
const OUR_BACKEND = 'https://api.touchmade.dev/**'
const BUILT_KEY = `<meta content="${PROJECT_KEY}" name="statistics-project-key"/>`
const TEST_KEY =
  '<meta content="phc_made_up_for_this_test" name="statistics-project-key"/>'
const ownWebsite = { 'Access-Control-Allow-Origin': '*' }

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// Our backend is never asked: every message ends here, with this answer.
async function answerForms(page, status) {
  const sentForms = []

  await page.route(OUR_BACKEND, async function answer(route) {
    const request = route.request()

    if (request.method() == 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: { ...ownWebsite, 'Access-Control-Allow-Headers': '*' },
      })

      return
    }

    sentForms.push(request.postDataJSON())
    await route.fulfill({ status, headers: ownWebsite })
  })

  return sentForms
}

async function openPricing(viewport) {
  const page = await site.browser.newPage({ viewport })

  await page.goto(`${site.address}/pricing`)

  return page
}

function describePricing() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('without scripts it shows the price and the first phones on the first screen', async function showsFirstScreen() {
    const context = await site.browser.newContext({
      javaScriptEnabled: false,
      viewport: laptop,
    })
    const page = await context.newPage()

    await page.goto(`${site.address}/pricing`)

    const claim = page.locator('#pricing-claim')
    const firstPhone = page.getByText('Book your visit in a minute')

    expect(await claim.textContent()).toContain(legalFacts.firstPrice)
    expect((await firstPhone.boundingBox()).y).toBeLessThan(laptop.height)
    await context.close()
  }, 30000)

  test('names its main address for search engines, and the waiting list stays out of them', function namesAddress() {
    const pricing = readFileSync(`${builtFolder}/pricing.html`, 'utf8')
    const waitingList = readFileSync(`${builtFolder}/waiting-list.html`, 'utf8')

    expect(pricing).toContain(`rel="canonical" href="${siteUrl}/pricing"`)
    expect(waitingList).toContain('noindex')
  })

  test('the front page loads neither the screens nor the words of the booking app', async function loadsOnlyHere() {
    const page = await site.browser.newPage()

    async function readScripts(path) {
      await page.goto(`${site.address}${path}`)

      const scripts = await page.locator('script[src]').all()
      const addresses = await Promise.all(
        scripts.map(function readAddress(script) {
          return script.getAttribute('src')
        }),
      )
      const ownAddresses = addresses.filter(function isOwn(address) {
        return address.startsWith('/_expo/')
      })

      return ownAddresses
        .map(function readScript(address) {
          return readFileSync(`${builtFolder}${address}`, 'utf8')
        })
        .join('\n')
    }

    const pricing = await readScripts('/pricing')
    const frontPage = await readScripts('/')

    for (const part of ['pricing-stage', 'What clients see']) {
      expect(pricing.includes(part), part).toBe(true)
      expect(frontPage.includes(part), part).toBe(false)
    }

    await page.close()
  }, 30000)

  test.each([shortPhone, tallPhone, laptop])(
    'on a screen of $width by $height the name of the business can be typed without scrolling',
    async function showsNameBar(viewport) {
      const page = await openPricing(viewport)
      const nameBar = await page.locator('#pricing-bar').boundingBox()

      expect(nameBar.y + nameBar.height).toBeLessThan(viewport.height)
      await page.close()
    },
    30000,
  )

  test('the question about cookies leaves the name of the business free', async function keepsBarsApart() {
    const page = await site.browser.newPage({ viewport: laptop })

    await page.route('**/*', async function answerRequest(route) {
      const address = route.request().url()

      if (address.startsWith(site.address) == false) {
        await route.abort()

        return
      }

      if (address.endsWith('/pricing') == false) {
        await route.continue()

        return
      }

      const answer = await route.fetch()
      const html = await answer.text()

      await route.fulfill({
        response: answer,
        body: html.replace(BUILT_KEY, TEST_KEY),
      })
    })
    await page.goto(`${site.address}/pricing`)

    const question = page.locator('.consent-card')
    const nameBar = page.locator('#pricing-bar')

    await question.waitFor()
    await expect
      .poll(async function isApart() {
        const questionPlace = await question.boundingBox()
        const namePlace = await nameBar.boundingBox()

        return namePlace.y + namePlace.height < questionPlace.y
      })
      .toBe(true)
    await page.close()
  }, 30000)

  test('the service that a client chooses is the one that the owner sees', async function carriesChoice() {
    const page = await openPricing(laptop)
    const openPhone = page.locator('.pricing-place[data-open=true]')
    const next = page.getByRole('button', { name: 'Next screen' })

    async function walkTo(screenName) {
      while (
        (await page.locator('#pricing-walk-name b').textContent()) != screenName
      ) {
        await next.click()
      }
    }

    await page.getByText('Book your visit in a minute').click({ force: true })
    await walkTo('Choose a service')
    await openPhone.getByRole('button', { name: 'Color and cut' }).click()
    await walkTo('Confirm and pay')

    expect(await openPhone.textContent()).toContain('$120')

    await walkTo('A visit')

    expect(await openPhone.textContent()).toContain('Color and cut')
    await page.close()
  }, 60000)

  test('an address that is not complete is never sent', async function keepsWrongAddress() {
    const page = await openPricing(laptop)
    const sentForms = await answerForms(page, 202)

    await page.getByLabel('Your email').fill('ada@')
    await page
      .locator('#waiting-list-form')
      .getByRole('button', { name: 'Tell me when it is ready' })
      .click()
    await page.getByText('This address isn’t complete').waitFor()

    expect(sentForms).toEqual([])
    await page.close()
  }, 30000)

  test('after joining it asks for the link in the email', async function asksToConfirm() {
    const page = await openPricing(laptop)
    const sentForms = await answerForms(page, 202)

    await page.getByLabel('Your email').fill('ada@example.com')
    await page.getByLabel('Your email').press('Enter')
    await page.getByText('Check your inbox').waitFor()

    expect(sentForms).toEqual([
      { email: 'ada@example.com', appName: 'booking', robotTrap: '' },
    ])
    await page.close()
  }, 30000)

  test('without an answer the address stays and can be sent again', async function keepsAddress() {
    const page = await openPricing(laptop)

    await answerForms(page, 500)
    await page.getByLabel('Your email').fill('ada@example.com')
    await page.getByLabel('Your email').press('Enter')
    await page.getByRole('button', { name: 'Try again' }).waitFor()

    expect(await page.getByLabel('Your email').inputValue()).toBe(
      'ada@example.com',
    )
    await page.close()
  }, 30000)

  test('the link in the email puts somebody on the list, and lets them leave', async function confirmsAndLeaves() {
    const page = await site.browser.newPage()
    const sentForms = await answerForms(page, 204)

    await page.goto(`${site.address}/waiting-list?code=one-code`)
    await page.getByText('You are on the list').waitFor()
    await page.getByRole('button', { name: 'Take me off the list' }).click()
    await page.getByText('You are off the list').waitFor()

    expect(sentForms).toEqual([
      { confirmCode: 'one-code' },
      { confirmCode: 'one-code' },
    ])
    await page.close()
  }, 30000)
}

describe('the pricing page', describePricing)
