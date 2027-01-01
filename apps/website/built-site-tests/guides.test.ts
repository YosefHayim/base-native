import { afterAll, beforeAll, describe, expect, test } from 'vitest'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import { guideLinks } from '../src/docs/shell/docs-groups.ts'

// Five pages, one after the other, on a computer that may be busy.
const WALK_MILLISECONDS = 30_000

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openGuide(address: string, width: number) {
  const page = await site.browser.newPage({
    viewport: { width, height: 900 },
  })

  await page.goto(`${site.address}${address}`)
  await page.locator('#guide-title').waitFor()

  return page
}

function describeGuides() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(guideLinks)(
    'every line of "On this page" leads to a part of $href',
    async function leadsToAPart({ href }) {
      const page = await openGuide(href, 1440)
      const contents = page.locator('#guide-contents a')

      await contents.first().waitFor()

      const addresses = await contents.evaluateAll(
        function readAddresses(links) {
          return links.map(function readAddress(link) {
            return link.getAttribute('href')
          })
        },
      )

      for (const address of addresses) {
        if (address == null) {
          throw new Error(`A line of "On this page" on ${href} has no address`)
        }

        const [, partId] = address.split('#')
        const part = page.locator(`[id="${partId}"]`)

        expect(await part.count(), address).toBe(1)
      }

      await page.close()
    },
  )

  test.each(guideLinks)(
    '$href fits on a phone without moving sideways',
    async function fitsOnAPhone({ href }) {
      const page = await openGuide(href, 390)

      const hiddenWidth = await page.evaluate(function measureHiddenWidth() {
        const { scrollWidth, clientWidth } = document.documentElement

        return scrollWidth - clientWidth
      })

      expect(hiddenWidth).toBe(0)

      await page.close()
    },
  )

  test(
    'a reader walks through all guides in their order',
    async function walksThrough() {
      const [firstGuide, ...laterGuides] = guideLinks

      if (firstGuide == undefined) {
        throw new Error('There is no guide to walk through')
      }

      const page = await openGuide(firstGuide.href, 1440)

      for (const nextGuide of laterGuides) {
        await page
          .getByRole('link', { name: `Next ${nextGuide.label}` })
          .click()
        await page.waitForURL(`**${nextGuide.href}`)
        await page
          .locator('#guide-title', { hasText: nextGuide.label })
          .waitFor()
      }

      await page.close()
    },
    WALK_MILLISECONDS,
  )
}

describe('guides', describeGuides)
