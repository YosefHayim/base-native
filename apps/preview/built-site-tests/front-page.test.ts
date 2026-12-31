import type { Page, ViewportSize } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import words from '../src/front-page/words.json' with { type: 'json' }

const laptop = { width: 1440, height: 900 }
const phone = { width: 390, height: 844 }

const MOST_WINDOWS = 30

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openFrontPage(viewport: ViewportSize) {
  const page = await site.browser.newPage({ viewport })

  await page.goto(site.address)
  // The page is alive once the scripts have named its cursors.
  await page.waitForSelector('#touchmade-cursors', { state: 'attached' })

  return page
}

// Our own server is never asked by a test.
async function answerForms(page: Page, status: number) {
  const sentForms: unknown[] = []

  await page.route('https://api.touchmade.dev/**', function answer(route) {
    if (route.request().method() == 'POST') {
      sentForms.push(route.request().postDataJSON())
    }

    return route.fulfill({
      status,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
      },
    })
  })

  return sentForms
}

async function sendEmail(page: Page, email: string) {
  const news = page.locator('#footer-news')

  await news.locator('input[type=email]').fill(email)
  await news.getByRole('button', { name: 'Join the newsletter' }).click()

  return news
}

function scrollOneWindow() {
  const frontPage = document.querySelector('#front-page')

  if (frontPage == null) {
    throw new Error('The front page is missing')
  }

  const before = frontPage.scrollTop

  frontPage.scrollBy({ top: window.innerHeight * 0.8, behavior: 'instant' })

  return frontPage.scrollTop > before
}

function readBrandColor(part: Element) {
  return getComputedStyle(part).getPropertyValue('--tm-primary')
}

describe('the front page', function describeFrontPage() {
  beforeAll(openSite, 60_000)
  afterAll(closeSite)

  test('the promise, the price and the first screen can be seen before any code has loaded', async function isBuiltAhead() {
    const page = await site.browser.newPage({
      viewport: laptop,
      javaScriptEnabled: false,
    })

    await page.goto(site.address)

    const promise = page.getByRole('heading', { level: 1 })
    const price = page.locator('#front-access-price')

    expect(await promise.textContent()).toContain('React Native components')
    expect(await price.textContent()).toContain('$29.99')
    expect(await page.getByText('Welcome back').first().isVisible()).toBe(true)
    await page.close()
  })

  test.each([laptop, phone])(
    'from top to bottom nothing fails and nothing is wider than a window of $width',
    async function fitsTheWindow(viewport) {
      const page = await site.browser.newPage({ viewport })
      const problems: string[] = []

      page.on('pageerror', function noteProblem({ message }) {
        problems.push(message)
      })
      await page.goto(site.address)
      await page.waitForSelector('#touchmade-cursors', { state: 'attached' })

      let windowCount = 0
      let isMoving = true

      while (isMoving && windowCount < MOST_WINDOWS) {
        isMoving = await page.evaluate(scrollOneWindow)
        windowCount += 1
        await page.waitForTimeout(250)
      }

      const wider = await page.evaluate(function readWidth() {
        const frontPage = document.querySelector('#front-page')

        if (frontPage == null) {
          throw new Error('The front page is missing')
        }

        return frontPage.scrollWidth - frontPage.clientWidth
      })

      expect(windowCount).toBeGreaterThan(5)
      expect(wider).toBeLessThanOrEqual(0)
      expect(problems).toEqual([])
      await page.close()
    },
    60_000,
  )

  test('while the page still arrives, the stage and the buttons wait, so nothing jumps', async function waitsForTheStage() {
    const page = await site.browser.newPage({ viewport: phone })

    await page.route(`${site.address}/`, async function cutOff(route) {
      const builtPage = await route.fetch()
      const html = await builtPage.text()
      const [arrivedHtml] = html.split('id="front-pay"')

      if (arrivedHtml == undefined) {
        throw new Error('The front page arrived empty')
      }

      await route.fulfill({
        contentType: 'text/html; charset=utf-8',
        body: arrivedHtml,
      })
    })
    await page.goto(`${site.address}/`)

    await page.locator('#front-introduction').waitFor()
    await page.locator('#front-bench').waitFor({ state: 'attached' })
    expect(await page.locator('#front-bench').isVisible()).toBe(false)
    expect(await page.locator('#front-actions').isVisible()).toBe(false)
    await page.close()
  }, 30_000)

  test('whoever comes from another page gets the whole front page', async function arrivesComplete() {
    const page = await site.browser.newPage({ viewport: laptop })

    await page.goto(`${site.address}/components/button`)
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })
    await page.locator('#docs-top-bar a[href="/"]').click()
    await page.locator('#front-hero').waitFor()
    await page.locator('#front-wall-tabs').waitFor()
    await page.locator('#front-access-price').waitFor()
    await page.locator('#footer-news').waitFor()
    await page.close()
  }, 30_000)

  test('nothing in the page has the same id as something else', async function namesEachPartOnce() {
    const page = await openFrontPage(laptop)

    const repeatedIds = await page.evaluate(function listRepeatedIds() {
      const ids = [...document.querySelectorAll('[id]')].map(
        function readId(part) {
          return part.id
        },
      )

      return ids.filter(function isRepeated(id, place) {
        return ids.indexOf(id) != place
      })
    })

    expect(repeatedIds).toEqual([])
    await page.close()
  }, 30_000)

  test('a brand color changes the keys beside the phone', async function wearsTheColor() {
    const page = await openFrontPage(laptop)
    const swatches = page.locator('.front-colors').first()
    const sample = page.locator('.front-key').first()

    await swatches.getByRole('button', { name: 'Green' }).click()

    const green = await sample.evaluate(readBrandColor)

    await swatches.getByRole('button', { name: 'Orange' }).click()
    await expect
      .poll(function readKey() {
        return sample.evaluate(readBrandColor)
      })
      .not.toBe(green)
    await page.close()
  }, 30_000)

  test('a press on a login in the phone, before that screen is awake, still signs in', async function keepsEarlyLogin() {
    const page = await site.browser.newPage({ viewport: phone })
    const screenScript = Promise.withResolvers<void>()

    await page.route('**/sign-in-try-*', async function hold(route) {
      await screenScript.promise
      await route.continue()
    })
    await page.goto(site.address)
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })

    const login = page.locator('#front-sign-in').getByRole('button').first()

    await login.click()
    expect(await login.getAttribute('aria-busy')).not.toBe('true')
    screenScript.resolve()
    await page.locator('#front-sign-in [aria-busy=true]').waitFor()
    await page.close()
  }, 30_000)

  test('whoever pays sees it on the phone', async function showsPaidScreen() {
    const page = await openFrontPage(laptop)
    const { bench } = words

    await page.getByRole('button', { name: bench.pay }).focus()
    // Held down until it is paid, as a finger slides it to the end.
    await page.keyboard.down('Enter')
    await page.locator('#front-phone').getByText(bench.paidTitle).waitFor()
    await page.keyboard.up('Enter')
    await page.close()
  }, 30_000)

  test('a press on a group shows the parts of that group', async function showsTheGroup() {
    const page = await openFrontPage(laptop)
    const tabs = page.locator('#front-wall-tabs')

    await tabs.scrollIntoViewIfNeeded()

    const forms = tabs.getByRole('button', { name: 'Forms' })

    await forms.click()
    await expect
      .poll(function isChosen() {
        return forms.getAttribute('aria-pressed')
      })
      .toBe('true')
    await page
      .locator('#front-wall a[href="/components/text-field"]')
      .first()
      .waitFor()
    await page.close()
  }, 30_000)

  test('the newsletter sends one email address', async function joinsTheNewsletter() {
    const page = await openFrontPage(laptop)
    const sentForms = await answerForms(page, 202)
    const news = await sendEmail(page, 'ada@example.com')

    // Whoever leaves an address can read what happens with it.
    const privacyLink = news.getByRole('link', { name: 'Privacy' })

    expect(await privacyLink.getAttribute('href')).toContain('/privacy')
    await news.getByText('Check your inbox').waitFor()
    expect(sentForms).toEqual([
      { email: 'ada@example.com', appName: 'newsletter', robotTrap: '' },
    ])
    await page.close()
  }, 30_000)

  test('an address typed before the page works is kept and sent', async function keepsEarlyAddress() {
    const page = await site.browser.newPage({ viewport: laptop })
    const sentForms = await answerForms(page, 202)
    const scripts = Promise.withResolvers<void>()

    await page.route('**/_expo/static/js/web/*', async function hold(route) {
      await scripts.promise
      await route.continue()
    })
    await page.goto(site.address, { waitUntil: 'commit' })

    const news = await sendEmail(page, 'ada@example.com')

    scripts.resolve()
    await news.getByText('Check your inbox').waitFor()
    expect(sentForms).toHaveLength(1)
    await page.close()
  }, 30_000)

  test('an address that is not complete never leaves the newsletter form', async function keepsWrongAddress() {
    const page = await openFrontPage(laptop)
    const sentForms = await answerForms(page, 202)
    const news = await sendEmail(page, 'ada@')

    await news.getByText('That address isn’t complete').waitFor()
    expect(sentForms).toEqual([])
    await page.close()
  }, 30_000)

  test('when the list is full, the typed address stays in the field', async function keepsTheAddress() {
    const page = await openFrontPage(laptop)

    await answerForms(page, 503)

    const news = await sendEmail(page, 'ada@example.com')

    await news.getByText('The list is full for today').waitFor()
    expect(await news.locator('input[type=email]').inputValue()).toBe(
      'ada@example.com',
    )
    await page.close()
  }, 30_000)

  test('whoever left a list gets back to the newsletter form with one press', async function leadsToTheForm() {
    const page = await site.browser.newPage({ viewport: laptop })

    await answerForms(page, 204)
    await page.goto(`${site.address}/waiting-list?code=example`)
    await page.getByRole('button', { name: 'Take me off the list' }).click()
    await page.getByRole('button', { name: 'Go to the newsletter' }).click()

    const field = page.locator('#footer-news input[type=email]')

    await expect
      .poll(async function isInTheWindow() {
        const place = await field.boundingBox()

        return place != null && place.y > 0 && place.y < laptop.height
      })
      .toBe(true)
    await page.close()
  }, 30_000)
})
