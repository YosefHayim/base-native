import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { builtFolder, openBuiltSite } from './open-built-site.mjs'

const CHECKOUT_ID = '3f9c1a52-7b1e-4c9d-9a51-2f6e8d0b4c11'
const OUR_BACKEND = 'https://api.touchmade.dev/**'
const OPEN_LIBRARY = 'Open your library'

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// A made-up server that gives these answers, one after the other.
async function openPage(address, answers) {
  const context = await site.browser.newContext()
  const page = await context.newPage()
  const asked = []

  await context.route(OUR_BACKEND, function answerCheckout(route) {
    const status = answers[asked.length] ?? answers.at(-1)
    asked.push(route.request().url())

    return route.fulfill({
      json: { status },
      headers: { 'access-control-allow-origin': '*' },
    })
  })
  await page.goto(`${site.address}${address}`)

  return { context, page, asked }
}

describe('thanking a buyer', () => {
  beforeAll(openSite)
  afterAll(closeSite)

  test('the built page holds no thanks without scripts, only the way to pricing', () => {
    const html = readFileSync(`${builtFolder}/thank-you.html`, 'utf8')

    expect(html).toContain('href="/pricing"')
    expect(html).not.toContain(OPEN_LIBRARY)
    expect(html).not.toContain('Who are we thanking?')
    expect(html).not.toContain('>Thank you<')
  })

  test.each(['/thank-you', '/thank-you?checkout_id=order-7'])(
    '%s leads to pricing without asking anybody',
    async (address) => {
      const { context, page, asked } = await openPage(address, ['paid'])

      await page.waitForURL(`${site.address}/pricing`)
      expect(asked).toEqual([])
      await context.close()
    },
    30_000,
  )

  test('a confirmation that arrives late turns waiting into thanks, also after a reload', async () => {
    const { context, page, asked } = await openPage(
      `/thank-you?checkout_id=${CHECKOUT_ID}`,
      ['waiting', 'paid'],
    )

    await page
      .getByRole('heading', { name: 'Confirming your payment' })
      .waitFor()
    expect(await page.getByText(OPEN_LIBRARY).count()).toBe(0)
    await page.getByRole('link', { name: OPEN_LIBRARY }).waitFor()
    expect(asked[0]).toContain(`/purchases/checkouts/${CHECKOUT_ID}`)
    expect(page.url()).toBe(`${site.address}/thank-you`)

    await page.reload()
    await page.getByRole('link', { name: OPEN_LIBRARY }).waitFor()
    await context.close()
  }, 30_000)

  test('a server that fails is said so, with a button to check again', async () => {
    const context = await site.browser.newContext()
    const page = await context.newPage()

    await page.clock.install()
    await context.route(OUR_BACKEND, function failToAnswer(route) {
      return route.abort()
    })
    await page.goto(`${site.address}/thank-you?checkout_id=${CHECKOUT_ID}`)
    await page
      .getByRole('heading', { name: 'Confirming your payment' })
      .waitFor()

    const again = page.getByRole('button', { name: 'Check again' })

    for (const _second of Array(70).keys()) {
      await page.clock.runFor(1000)
    }

    await again.waitFor()
    expect(await page.getByText(OPEN_LIBRARY).count()).toBe(0)
    await context.close()
  }, 60_000)

  test('a typed name is spelled and engraved, and never leaves the browser', async () => {
    const { context, page } = await openPage(
      `/thank-you?checkout_id=${CHECKOUT_ID}`,
      ['paid'],
    )
    const sent = []

    await page.getByLabel('Who are we thanking?').waitFor()
    page.on('request', function noteRequest(request) {
      sent.push(`${request.url()} ${request.postData()}`)
    })
    await page.getByLabel('Who are we thanking?').fill('Marigold')

    const wall = page.getByRole('img', {
      name: 'A wall of switches that spells Thank you Marigold',
    })

    await wall.waitFor()
    expect(await page.locator('.card-front bdi').textContent()).toBe('Marigold')
    expect(page.url()).not.toContain('Marigold')
    expect(sent.join()).not.toContain('Marigold')
    await context.close()
  }, 30_000)
})
