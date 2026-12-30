import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

describe('thanking a buyer', () => {
  beforeAll(openSite)
  afterAll(closeSite)

  test('a typed name is spelled and engraved, and never leaves the browser', async () => {
    const context = await site.browser.newContext()
    const page = await context.newPage()
    const sent: string[] = []

    await page.goto(`${site.address}/thank-you`, { waitUntil: 'networkidle' })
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
