import { readFileSync } from 'node:fs'
import type { Page, ViewportSize } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'
import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { legalFacts } from '../src/legal/facts.ts'
import { CHECKOUT_LINK, isOnSale } from '../src/sale/checkout-link.ts'

const laptop = { width: 1440, height: 900 }
const tallPhone = { width: 390, height: 844 }
// Long enough for something that should not happen.
const QUIET_MILLISECONDS = 1000
const OUR_BACKEND = 'https://api.touchmade.dev/**'
const ownWebsite = { 'Access-Control-Allow-Origin': '*' }

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// Our backend is never asked: every message ends here, with this answer.
async function answerForms(page: Page, status: number) {
  const sentForms: unknown[] = []

  await page.route(OUR_BACKEND, async function answer(route) {
    const request = route.request()

    if (request.method() == 'OPTIONS') {
      await route.fulfill({
        status: 204,
        headers: { ...ownWebsite, 'Access-Control-Allow-Headers': '*' },
      })

      return
    }

    // Every page asks once whether the assistant is on. That is no form.
    if (request.method() == 'GET') {
      await route.fulfill({ status: 404, headers: ownWebsite })

      return
    }

    sentForms.push(request.postDataJSON())
    await route.fulfill({ status, headers: ownWebsite })
  })

  return sentForms
}

async function openPricing(viewport: ViewportSize) {
  const page = await site.browser.newPage({ viewport })

  await page.goto(`${site.address}/pricing`)

  return page
}

function readFocusedId(page: Page) {
  return async function readId() {
    return page.evaluate(function readFocused() {
      return document.activeElement?.id
    })
  }
}

// The form to join the waiting list is on the page only while nothing is sold.
const testWaitingListForm = test.skipIf(isOnSale)

function describePricing() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('without scripts it shows the price and names every part on the page', async function showsEverything() {
    const context = await site.browser.newContext({
      javaScriptEnabled: false,
      viewport: laptop,
    })
    const page = await context.newPage()

    await page.goto(`${site.address}/pricing`)

    const claim = page.locator('#pricing-claim')

    expect(await claim.textContent()).toContain(legalFacts.launchPrice)
    expect(await page.locator('.shelf-side button').count()).toBe(25)
    expect(await page.locator('#pricing-bench figure').count()).toBe(7)
    expect(await page.locator('#pricing-phones figure').count()).toBe(3)

    const shelfPlace = await page.locator('#pricing-shelf').boundingBox()

    expect(shelfPlace?.y).toBeLessThan(laptop.height)
    await context.close()
  }, 30000)

  test('names its main address for search engines, and the waiting list stays out of them', function namesAddress() {
    const pricing = readFileSync(`${builtFolder}/pricing.html`, 'utf8')
    const waitingList = readFileSync(`${builtFolder}/waiting-list.html`, 'utf8')

    expect(pricing).toContain(`rel="canonical" href="${siteUrl}/pricing"`)
    expect(waitingList).toContain('noindex')
  })

  test('the front page loads neither the films list nor the words of the pricing page', async function loadsOnlyHere() {
    const page = await site.browser.newPage()

    async function readScripts(path: string) {
      await page.goto(`${site.address}${path}`)

      // At once: the scripts that come after the page leave no element behind.
      const addresses = await page.evaluate(function listAddresses() {
        return [...document.querySelectorAll('script[src]')].map(
          function readAddress(script) {
            const source = script.getAttribute('src')

            if (source == null) {
              throw new Error('A script of the page has no address')
            }

            return source
          },
        )
      })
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

    for (const part of ['pricing-shelf', 'A complete booking app']) {
      expect(pricing.includes(part), part).toBe(true)
      expect(frontPage.includes(part), part).toBe(false)
    }

    await page.close()
  }, 30000)

  test('the keyboard shows which name it is on', async function showsFocus() {
    const page = await openPricing(laptop)

    await page.getByRole('button', { name: 'Dashboard', exact: true }).focus()
    await page.keyboard.press('Tab')

    const outline = await page
      .locator('*:focus')
      .evaluate(function readOutline(focusedName) {
        return getComputedStyle(focusedName).outlineStyle
      })

    expect(outline).toBe('solid')
    await page.close()
  }, 30000)

  test('pressing a name shows that part on the screen', async function showsPart() {
    const page = await openPricing(laptop)
    const name = page.getByRole('button', { name: 'Billing and usage' })

    await name.press('Enter')
    await expect
      .poll(function readPressed() {
        return name.getAttribute('aria-pressed')
      })
      .toBe('true')

    const shown = page.locator('#pricing-shelf-stage img')

    await expect
      .poll(function readPicture() {
        return shown.getAttribute('src')
      })
      .toContain('/media/pricing/billing.')
    await page.close()
  }, 30000)

  test('a film runs only while it is seen', async function playsWhatIsSeen() {
    const page = await openPricing(laptop)

    await page.locator('#pricing-shelf-stage video').waitFor()

    expect(await page.locator('#pricing-bench video').count()).toBe(0)
    await page.close()
  }, 30000)

  test('for somebody who asks for less motion every film is a still picture', async function staysStill() {
    const page = await site.browser.newPage({
      viewport: laptop,
      reducedMotion: 'reduce',
    })

    await page.goto(`${site.address}/pricing`)
    await page.locator('#pricing-bench').scrollIntoViewIfNeeded()
    await page.waitForTimeout(QUIET_MILLISECONDS)

    expect(await page.locator('#pricing-page video').count()).toBe(0)
    await page.close()
  }, 30000)

  test('on a phone nothing sticks out sideways', async function fitsPhone() {
    const page = await openPricing(tallPhone)

    const spill = await page.evaluate(function measure() {
      const scroller = document.getElementById('docs-scroller')

      if (scroller == null) {
        throw new Error('The page has no scroller')
      }

      return scroller.scrollWidth - scroller.clientWidth
    })

    expect(spill).toBe(0)
    await page.close()
  }, 30000)

  test.runIf(isOnSale)(
    'both keys lead to the checkout, and nobody is asked for an email',
    async function sellsAtOnce() {
      const page = await openPricing(laptop)

      for (const part of ['#pricing-claim', '#pricing-price']) {
        const key = page
          .locator(part)
          .getByRole('link', { name: 'Get lifetime access' })

        expect(await key.getAttribute('href'), part).toBe(CHECKOUT_LINK)
      }

      expect(await page.locator('#waiting-list-form').count()).toBe(0)
      await page.close()
    },
    30000,
  )

  testWaitingListForm(
    'the key under the claim takes the keyboard to the email field',
    async function asksAtOnce() {
      const page = await openPricing(laptop)

      await page
        .locator('#pricing-claim')
        .getByRole('button', { name: 'Tell me when it is ready' })
        .click()

      await expect
        .poll(function readFocused() {
          return page.evaluate(function readType() {
            return document.querySelector('#pricing-price :focus') != null
          })
        })
        .toBe(true)
      await page.close()
    },
    30000,
  )

  testWaitingListForm(
    'an address that is not complete is never sent',
    async function keepsWrongAddress() {
      const page = await openPricing(laptop)
      const sentForms = await answerForms(page, 202)

      await page.locator('#pricing-price').getByLabel('Your email').fill('ada@')
      await page
        .locator('#waiting-list-form')
        .getByRole('button', { name: 'Tell me when it is ready' })
        .click()
      await page.getByText('This address isn’t complete').waitFor()

      expect(sentForms).toEqual([])
      await page.close()
    },
    30000,
  )

  testWaitingListForm(
    'after joining it asks for the link in the email',
    async function asksToConfirm() {
      const page = await openPricing(laptop)
      const sentForms = await answerForms(page, 202)

      await page
        .locator('#pricing-price')
        .getByLabel('Your email')
        .fill('ada@example.com')
      await page
        .locator('#pricing-price')
        .getByLabel('Your email')
        .press('Enter')
      await page.getByText('Check your inbox').waitFor()

      expect(sentForms).toEqual([
        { email: 'ada@example.com', appName: 'booking', robotTrap: '' },
      ])
      await page.close()
    },
    30000,
  )

  testWaitingListForm(
    'the answer after joining never says who is on the list, and a screen reader gets it at once',
    async function tellsNobody() {
      const page = await openPricing(laptop)

      await answerForms(page, 202)
      await page
        .locator('#pricing-price')
        .getByLabel('Your email')
        .fill('ada@example.com')
      await page
        .locator('#pricing-price')
        .getByLabel('Your email')
        .press('Enter')

      const answer = page.locator('#waiting-list-answer')

      await expect.poll(readFocusedId(page)).toBe('waiting-list-answer')
      expect(await answer.textContent()).toContain('If ada@example.com is new')
      expect(await answer.textContent()).toContain('on the list already')
      await page.close()
    },
    30000,
  )

  testWaitingListForm.each(['error', 'silence'])(
    'when the backend answers with %s the address stays and can be sent again',
    async function keepsAddress(problem) {
      const page = await openPricing(laptop)

      if (problem == 'error') {
        await answerForms(page, 500)
      }

      if (problem == 'silence') {
        await page.route(OUR_BACKEND, function stayQuiet() {})
      }

      await page
        .locator('#pricing-price')
        .getByLabel('Your email')
        .fill('ada@example.com')
      await page
        .locator('#pricing-price')
        .getByLabel('Your email')
        .press('Enter')

      const tryAgain = page
        .locator('#waiting-list-form')
        .getByRole('button', { name: 'Try again' })

      await tryAgain.waitFor({ timeout: 15000 })

      expect(
        await page
          .locator('#pricing-price')
          .getByLabel('Your email')
          .inputValue(),
      ).toBe('ada@example.com')
      await expect
        .poll(async function hasFocus() {
          return tryAgain.evaluate(function isFocused(button) {
            return document.activeElement == button
          })
        })
        .toBe(true)
      await page.close()
    },
    30000,
  )

  test('opening the link in the email changes nothing, because mail scanners open it too', async function waitsForPress() {
    const page = await site.browser.newPage()
    const sentForms = await answerForms(page, 204)

    await page.goto(`${site.address}/waiting-list?code=one-code`)
    await page
      .getByRole('button', { name: 'Yes, put me on the list' })
      .waitFor()
    await page.waitForTimeout(QUIET_MILLISECONDS)

    expect(sentForms).toEqual([])
    await page.close()
  }, 30000)

  test.each([
    {
      button: 'Yes, put me on the list',
      answer: 'You are on the list',
      address: 'https://api.touchmade.dev/waiting-list/confirm',
    },
    {
      button: 'Take me off the list',
      answer: 'You are off the list',
      address: 'https://api.touchmade.dev/waiting-list/leave',
    },
  ])(
    'the page behind the email: "$button"',
    async function answersPress({ button, answer, address }) {
      const page = await site.browser.newPage()
      const sentForms = await answerForms(page, 204)

      await page.goto(`${site.address}/waiting-list?code=one-code`)

      const sending = page.waitForRequest(address)

      await page.getByRole('button', { name: button }).click()
      await sending
      await page.getByRole('heading', { name: answer }).waitFor()

      expect(sentForms).toEqual([{ confirmCode: 'one-code' }])
      await expect.poll(readFocusedId(page)).toBe('waiting-list-answer')
      await page.close()
    },
    30000,
  )

  test('beside the price stand the currency, the tax and what happens with the address', async function namesConditions() {
    const page = await openPricing(laptop)
    const price = page.locator('#pricing-price')

    expect(await price.textContent()).toContain('US dollars')
    expect(await price.textContent()).toContain('tax')
    expect(await price.locator('a[href="/privacy"]').count()).toBe(1)
    await page.close()
  }, 30000)
}

describe('the pricing page', describePricing)
