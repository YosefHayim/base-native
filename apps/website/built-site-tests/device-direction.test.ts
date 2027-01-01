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

// The clock stands at the start of the status bar.
function isClockOnTheRight(clock: Element) {
  if (clock.parentElement == null) {
    throw new Error('The clock is in no status bar')
  }

  const statusBar = clock.parentElement.getBoundingClientRect()
  const { left, width } = clock.getBoundingClientRect()

  return left + width / 2 > statusBar.left + statusBar.width / 2
}

async function openDevice(deviceName: string) {
  const page = await site.browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })

  await page.goto(`${site.address}/components/button`)
  await page.getByRole('button', { name: deviceName, exact: true }).click()

  const stage = page.locator('#stage-object')
  const clock = stage.getByText('9:41', { exact: true }).first()

  return { page, clock }
}

function describeDirection() {
  beforeAll(openSite)
  afterAll(closeSite)

  test.each(['Phone', 'Tablet'])(
    'the status bar of the %s turns around with the app',
    async function turnsAround(deviceName) {
      const { page, clock } = await openDevice(deviceName)

      expect(await clock.evaluate(isClockOnTheRight)).toBe(false)

      await page.getByRole('button', { name: 'Right to left' }).click()

      expect(await clock.evaluate(isClockOnTheRight)).toBe(true)

      await page.close()
    },
    30000,
  )
}

describe('a device with an app from right to left', describeDirection)
