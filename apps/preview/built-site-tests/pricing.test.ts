import { readFileSync } from 'node:fs'
import type { Page, ViewportSize } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'
import { siteUrl } from '../src/docs/shell/docs-urls.ts'
import { legalFacts } from '../src/legal/facts.ts'
import { PROJECT_KEY } from '../src/statistics/settings.ts'

const laptop = { width: 1440, height: 900 }
const shortPhone = { width: 390, height: 664 }
const tallPhone = { width: 390, height: 844 }
// Long enough for something that should not happen.
const QUIET_MILLISECONDS = 1000
const OUR_BACKEND = 'https://api.touchmade.dev/**'
const BUILT_KEY = `<meta content="${PROJECT_KEY}" name="statistics-project-key"/>`
const TEST_KEY =
  '<meta content="phc_made_up_for_this_test" name="statistics-project-key"/>'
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

// A phone changes from its picture to the live screen. Its place stays, and the
// row never stands still for a usual press.
async function pressTheFirstPhone(page: Page) {
  await page
    .locator('.pricing-place', { hasText: 'Book your visit in a minute' })
    .click({ force: true })
}

function readFocusedId(page: Page) {
  return async function readId() {
    return page.evaluate(function readFocused() {
      return document.activeElement?.id
    })
  }
}

async function readFocusedLabel(page: Page) {
  return page.evaluate(function readFocused() {
    return document.activeElement?.getAttribute('aria-label')
  })
}

// The name below the phone that holds the keyboard.
function readFocusedPhone(page: Page) {
  return async function readName() {
    return page.evaluate(function readFocused() {
      const place = document.activeElement?.closest('.pricing-place')

      return place?.querySelector('.pricing-name')?.textContent
    })
  }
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

    expect(await claim.textContent()).toContain(legalFacts.launchPrice)
    expect(await claim.textContent()).toContain('36 screens')
    expect(await claim.textContent()).toContain('still making it')
    expect((await firstPhone.boundingBox())?.y).toBeLessThan(laptop.height)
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

      if (nameBar == null) {
        throw new Error('The field for the name cannot be seen')
      }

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

        if (questionPlace == null || namePlace == null) {
          throw new Error('The question or the name field cannot be seen')
        }

        return namePlace.y + namePlace.height < questionPlace.y
      })
      .toBe(true)
    await page.close()
  }, 30000)

  test('the service that a client chooses is the one that the owner sees', async function carriesChoice() {
    const page = await openPricing(laptop)
    const openPhone = page.locator('.pricing-place[data-open=true]')
    const next = page.getByRole('button', { name: 'Next screen' })

    async function walkTo(screenName: string) {
      while (
        (await page.locator('#pricing-walk-name b').textContent()) != screenName
      ) {
        await next.click()
      }
    }

    await pressTheFirstPhone(page)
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

    await page.locator('#pricing-price').getByLabel('Your email').fill('ada@')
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

    await page
      .locator('#pricing-price')
      .getByLabel('Your email')
      .fill('ada@example.com')
    await page.locator('#pricing-price').getByLabel('Your email').press('Enter')
    await page.getByText('Check your inbox').waitFor()

    expect(sentForms).toEqual([
      { email: 'ada@example.com', appName: 'booking', robotTrap: '' },
    ])
    await page.close()
  }, 30000)

  test('the answer after joining never says who is on the list, and a screen reader gets it at once', async function tellsNobody() {
    const page = await openPricing(laptop)

    await answerForms(page, 202)
    await page
      .locator('#pricing-price')
      .getByLabel('Your email')
      .fill('ada@example.com')
    await page.locator('#pricing-price').getByLabel('Your email').press('Enter')

    const answer = page.locator('#waiting-list-answer')

    await expect.poll(readFocusedId(page)).toBe('waiting-list-answer')
    expect(await answer.textContent()).toContain('If ada@example.com is new')
    expect(await answer.textContent()).toContain('on the list already')
    await page.close()
  }, 30000)

  test.each(['error', 'silence'])(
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

  test('a finger can stop the row and let it go on', async function stopsRow() {
    const context = await site.browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: tallPhone,
    })
    const page = await context.newPage()

    await page.goto(`${site.address}/pricing`)

    async function moves() {
      const track = page.locator('#pricing-track')
      const before = await track.boundingBox()

      await page.waitForTimeout(QUIET_MILLISECONDS)

      const after = await track.boundingBox()

      if (before == null || after == null) {
        throw new Error('The row of phones cannot be seen')
      }

      return before.x != after.x
    }

    // On a slow computer the page takes a moment to wake up.
    await expect.poll(moves).toBe(true)

    await page.getByRole('button', { name: 'Stop the row' }).tap()
    await expect.poll(moves).toBe(false)

    await page.getByRole('button', { name: 'Let the row move' }).tap()
    await expect.poll(moves).toBe(true)
    await context.close()
  }, 30000)

  test('the arrow keys choose a color, and Tab stops at the colors once', async function choosesColor() {
    const page = await openPricing(laptop)

    await page.getByRole('radio', { name: 'Blue' }).focus()
    await page.keyboard.press('ArrowRight')

    const green = page.getByRole('radio', { name: 'Green' })

    expect(await green.getAttribute('aria-checked')).toBe('true')
    expect(await readFocusedLabel(page)).toBe('Green')

    await page.keyboard.press('ArrowLeft')
    await page.keyboard.press('ArrowLeft')
    expect(await readFocusedLabel(page)).toBe('Coffee')

    await page.keyboard.press('Tab')
    expect(await page.locator('[role=radio]:focus').count()).toBe(0)
    await page.close()
  }, 30000)

  test('Continue inside a phone takes the keyboard to the next phone', async function keepsFocus() {
    const page = await openPricing(laptop)

    await pressTheFirstPhone(page)
    await page
      .locator('.pricing-place[data-open=true]')
      .getByRole('button', { name: 'Book a visit' })
      .press('Enter')
    await expect.poll(readFocusedPhone(page)).toBe('What it does')

    await page.keyboard.press('Tab')
    expect(await readFocusedPhone(page)()).toBe('What it does')
    await page.close()
  }, 30000)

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
