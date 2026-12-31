import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import words from '../src/front-page/words.json' with { type: 'json' }

const phone = { width: 412, height: 823 }
const laptop = { width: 1440, height: 900 }

const { bench } = words

let site: BuiltSite

describe('the first window of the front page', function describeFirstWindow() {
  beforeAll(async function openSite() {
    site = await openBuiltSite()
  }, 60_000)

  afterAll(async function closeSite() {
    await site.close()
  })

  test('a press on a login in the phone, before that screen is awake, still signs in', async function keepsEarlyLogin() {
    const page = await site.browser.newPage({ viewport: phone })
    const screenScript = Promise.withResolvers<void>()

    await page.route('**/sign-in-try-*', async function holdBack(route) {
      await screenScript.promise
      await route.continue()
    })
    await page.goto(site.address)
    // The page around the phone is alive once it has named its cursors.
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })

    const login = page.locator('#front-sign-in').getByRole('button').first()

    await login.click()
    expect(await login.getAttribute('aria-busy')).not.toBe('true')
    screenScript.resolve()
    await page.locator('#front-sign-in [aria-busy=true]').waitFor()
    await page.close()
  }, 30_000)

  test('whoever pays sees it on the phone', async function showsPaidScreen() {
    const page = await site.browser.newPage({ viewport: laptop })

    await page.goto(site.address)
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })
    await page.getByRole('button', { name: bench.pay }).focus()
    // Held down until it is paid, as a finger slides it to the end.
    await page.keyboard.down('Enter')
    await page.locator('#front-phone').getByText(bench.paidTitle).waitFor()
    await page.keyboard.up('Enter')
    await page.close()
  }, 30_000)

  test('the title keeps its lines when its letters arrive late', async function keepsLines() {
    const page = await site.browser.newPage({ viewport: phone })
    const letters = Promise.withResolvers<void>()
    const title = page.getByRole('heading', { level: 1 })

    await page.route('**/*.woff2', async function holdBack(route) {
      await letters.promise
      await route.continue()
    })
    await page.goto(site.address, { waitUntil: 'commit' })
    await title.waitFor()

    const placeBefore = await title.boundingBox()

    letters.resolve()
    await page.waitForFunction(function haveLettersArrived() {
      return document.fonts.check('400 36px Site')
    })
    expect(await title.boundingBox()).toEqual(placeBefore)
    await page.close()
  }, 30_000)
})
