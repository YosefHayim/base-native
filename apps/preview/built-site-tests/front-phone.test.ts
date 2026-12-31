import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import words from '../src/front-page/words.json' with { type: 'json' }

const phone = { width: 412, height: 823 }
const iphone17Pro = { width: 402, height: 874 }
const iphone15 = { width: 393, height: 852 }
const laptop = { width: 1440, height: 900 }

const { bench, signInScreen } = words

let site: BuiltSite

describe('the first window of the front page', function describeFirstWindow() {
  beforeAll(async function openSite() {
    site = await openBuiltSite()
  }, 60_000)

  afterAll(async function closeSite() {
    await site.close()
  })

  test('the login on the phone answers together with the controls around it', async function answersTogether() {
    const page = await site.browser.newPage({ viewport: phone })

    await page.goto(site.address, { waitUntil: 'commit' })

    const wakesTogether = await page.waitForFunction(
      function areBothAwake(loginName) {
        const corner = document.querySelector('#front-finish button')
        const login = document.querySelector(`[aria-label="${loginName}"]`)

        // React leaves its marks on every element that it looks after.
        function isAwake(element: Element) {
          return Object.keys(element).some(function isMark(name) {
            return name.startsWith('__reactProps')
          })
        }

        if (corner == null || login == null || isAwake(corner) == false) {
          return null
        }

        return { isLoginAwake: isAwake(login) }
      },
      signInScreen.apple,
      { polling: 'raf' },
    )

    expect(await wakesTogether.jsonValue()).toEqual({ isLoginAwake: true })
    await page.close()
  }, 30_000)

  test('early presses on a corner and then on a login both count', async function keepsBothPresses() {
    const page = await site.browser.newPage({ viewport: phone })
    const scripts = Promise.withResolvers<void>()

    await page.route('**/_expo/static/js/web/*', async function hold(route) {
      await scripts.promise
      await route.continue()
    })
    await page.goto(site.address, { waitUntil: 'commit' })

    const corner = page.getByRole('button', { name: 'Round', exact: true })
    const login = page.getByRole('button', { name: signInScreen.apple })

    await corner.click()
    await login.click()
    expect(await corner.getAttribute('aria-pressed')).not.toBe('true')
    scripts.resolve()
    await page.locator('#front-phone [aria-busy=true]').waitFor()
    expect(await corner.getAttribute('aria-pressed')).toBe('true')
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

  // The bar beside a page takes no room on an iPhone, unlike on a computer.
  test.each([
    { viewport: phone },
    { viewport: iphone17Pro, isMobile: true },
    { viewport: iphone15, isMobile: true },
  ])(
    'on a phone $viewport.width wide, the title keeps its lines when its letters arrive late',
    async function keepsLines(device) {
      const page = await site.browser.newPage(device)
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
    },
    30_000,
  )
})
