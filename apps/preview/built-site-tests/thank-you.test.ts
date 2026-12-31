import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { builtFolder, openBuiltSite } from '../build-steps/open-built-site.ts'

const CHECKOUT_ID = '3f9c1a52-7b1e-4c9d-9a51-2f6e8d0b4c11'
const THANK_YOU = `/thank-you?checkout_id=${CHECKOUT_ID}`
const OUR_BACKEND = 'https://api.touchmade.dev/**'
const OPEN_LIBRARY = 'Open your library'
const PAID: ServerAnswer = { status: 'paid', firstName: 'Marigold' }

// What the server says about a purchase. A real one can leave the name out.
interface ServerAnswer {
  status: 'paid' | 'confirming'
  firstName?: string
}

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// A made-up server that gives these answers, one after the other.
async function openPage(address: string, answers: ServerAnswer[]) {
  const context = await site.browser.newContext()
  const page = await context.newPage()
  const asked: string[] = []

  await context.route(OUR_BACKEND, function answerCheckout(route) {
    const answer = answers[asked.length] ?? answers.at(-1)
    asked.push(route.request().url())

    return route.fulfill({
      json: answer,
      headers: { 'access-control-allow-origin': '*' },
    })
  })
  await page.goto(`${site.address}${address}`)

  return { context, page, asked }
}

describe('thanking a buyer', () => {
  beforeAll(openSite)
  afterAll(closeSite)

  test('the built page holds no thanks', () => {
    const html = readFileSync(`${builtFolder}/thank-you.html`, 'utf8')

    expect(html).not.toContain(OPEN_LIBRARY)
    expect(html).not.toContain('>Thank you<')
  })

  test('without scripts the page moves on to pricing', async () => {
    const context = await site.browser.newContext({ javaScriptEnabled: false })
    const page = await context.newPage()

    await page.goto(`${site.address}/thank-you`)

    await page.waitForURL(`${site.address}/pricing`)
    await context.close()
  }, 30_000)

  test.each(['/thank-you', '/thank-you?checkout_id=order-7'])(
    '%s leads to pricing without asking anybody',
    async (address) => {
      const { context, page, asked } = await openPage(address, [PAID])

      await page.waitForURL(`${site.address}/pricing`)
      expect(asked).toEqual([])
      await context.close()
    },
    30_000,
  )

  test('one press sends the checkout id to our server, in no address', async () => {
    const { context, page } = await openPage(THANK_YOU, [PAID])
    const button = page.getByRole('button', { name: OPEN_LIBRARY })
    await button.waitFor()

    const [press] = await Promise.all([
      page.waitForRequest(function isPress(request) {
        return request.method() == 'POST'
      }),
      button.click(),
    ])

    expect(press.url()).toBe('https://api.touchmade.dev/purchases/library')
    expect(press.postData()).toBe(`checkoutId=${CHECKOUT_ID}`)
    expect(press.headers()['origin']).toBe(site.address)
    await context.close()
  }, 30_000)

  test('a confirmation that arrives late turns waiting into thanks, also after a reload', async () => {
    const { context, page, asked } = await openPage(THANK_YOU, [
      { status: 'confirming' },
      PAID,
    ])

    await page.getByRole('heading', { name: 'One moment' }).waitFor()
    expect(await page.getByText(OPEN_LIBRARY).count()).toBe(0)
    await page.getByRole('button', { name: OPEN_LIBRARY }).waitFor()
    expect(asked[0]).toContain(`/purchases/checkouts/${CHECKOUT_ID}`)
    expect(page.url()).toBe(`${site.address}/thank-you`)

    await page.reload()
    await page.getByRole('button', { name: OPEN_LIBRARY }).waitFor()
    await context.close()
  }, 30_000)

  test('a failed payment lands on pricing with one sentence', async () => {
    const context = await site.browser.newContext()
    const page = await context.newPage()

    await context.route(OUR_BACKEND, function answerFailed(route) {
      return route.fulfill({
        json: { status: 'none', hasFailed: true },
        headers: { 'access-control-allow-origin': '*' },
      })
    })
    await page.goto(`${site.address}${THANK_YOU}`)
    await page.waitForURL(`${site.address}/pricing`)
    await page.getByText('Your payment didn’t go through.').waitFor()
    await context.close()
  }, 60_000)

  test('the buyer is greeted by name without typing, and can change it', async () => {
    const { context, page } = await openPage(THANK_YOU, [PAID])
    const sent: string[] = []
    const field = page.getByLabel('Name on the wall')

    await page
      .getByRole('img', {
        name: 'A wall of switches that spells Thank you Marigold',
      })
      .waitFor()
    expect(await page.locator('.card-front bdi').textContent()).toBe('Marigold')
    expect(await field.count()).toBe(0)

    page.on('request', function noteRequest(request) {
      sent.push(`${request.url()} ${request.postData()}`)
    })
    await page.getByRole('button', { name: 'Change name' }).click()
    await field.fill('Juniper')

    await page
      .getByRole('img', {
        name: 'A wall of switches that spells Thank you Juniper',
      })
      .waitFor()
    expect(page.url()).not.toContain('Juniper')
    expect(sent.join()).not.toContain('Juniper')
    await context.close()
  }, 30_000)

  test('a purchase without a name is thanked without a question', async () => {
    const { context, page } = await openPage(THANK_YOU, [{ status: 'paid' }])

    await page
      .getByRole('img', { name: 'A wall of switches that spells Thank you' })
      .waitFor()
    expect(await page.getByRole('textbox').count()).toBe(0)
    expect(
      await page.getByRole('button', { name: 'Change name' }).count(),
    ).toBe(0)
    await context.close()
  }, 30_000)
})
