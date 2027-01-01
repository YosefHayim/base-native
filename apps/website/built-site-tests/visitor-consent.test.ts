import { describe, expect, test } from 'vitest'

import { PURPOSES_EDITION } from '../src/consent/purposes.ts'
import {
  copyCommand,
  findBanner,
  findInBanner,
  goToOtherPage,
  LONGEST_VISIT_MILLISECONDS,
  listKeptByService,
  ONE_DAY,
  openSiteForVisitors,
  QUIET_MILLISECONDS,
  startVisit,
  TEST_SUPPORT_ADDRESS,
  VISITOR_NOTE,
  visit,
  waitUntilBannerIsGone,
} from './visitor.ts'

openSiteForVisitors()

describe('asking visitors', { timeout: LONGEST_VISIT_MILLISECONDS }, () => {
  test('outside touchmade.dev nobody is asked and nothing is loaded', async () => {
    await startVisit({ hasTestKey: false })

    expect(await findBanner().count()).toBe(0)
    expect(visit.requests).toEqual([])
    expect(
      await visit.page.getByRole('button', { name: 'Cookie settings' }).count(),
    ).toBe(0)
  })

  test('before an answer nothing is kept and nothing is sent', async () => {
    await startVisit({})
    await findBanner().waitFor()
    await copyCommand()
    await goToOtherPage()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(visit.requests).toEqual([])
    expect(await listKeptByService()).toEqual([])
    expect(await visit.context.cookies()).toEqual([])
    expect(await findBanner().count()).toBe(1)
  })

  test('scrolling and closing the settings are no answer', async () => {
    await startVisit({})
    await visit.page.mouse.move(700, 300)
    await visit.page.mouse.wheel(0, 2000)
    await findInBanner('Cookie settings').click()
    await visit.page.keyboard.press('Escape')
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(await findInBanner('No').isVisible()).toBe(true)
    expect(await findInBanner('OK').isVisible()).toBe(true)
    expect(visit.requests).toEqual([])
  })

  test('after a No nothing is sent and nobody is asked again', async () => {
    await startVisit({ supportAddress: TEST_SUPPORT_ADDRESS })
    await findInBanner('No').click()
    await findBanner().getByText('Fine, we keep no note').waitFor()
    await waitUntilBannerIsGone()
    await copyCommand()
    await visit.page.reload()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(await findBanner().count()).toBe(0)
    expect(visit.requests).toEqual([])
    expect(await listKeptByService()).toEqual([])
  })

  test('an answer that is too old is asked again and counts nothing', async () => {
    const tooLongAgo = Date.now() - 184 * ONE_DAY

    await startVisit({
      savedAnswer: `${PURPOSES_EDITION}|${tooLongAgo}|visits,use`,
    })
    await copyCommand()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(await findBanner().count()).toBe(1)
    expect(visit.requests).toEqual([])
    expect(await listKeptByService()).toEqual([])
  })

  test('the number is gone at the next visit after the 6 months', async () => {
    const tooLongAgo = Date.now() - 184 * ONE_DAY

    await startVisit({
      savedAnswer: `${PURPOSES_EDITION}|${tooLongAgo}|visits,use`,
    })
    await visit.page.evaluate(function keepOldNumber(noteName) {
      localStorage.setItem(noteName, 'old-number')
    }, VISITOR_NOTE)
    await visit.page.reload()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(await listKeptByService()).toEqual([])
  })

  test.for<'privacy control' | 'do not track'>([
    'privacy control',
    'do not track',
  ])(
    'a browser that says no for every website is never asked: %s',
    async (refusal) => {
      await startVisit({ refusal })
      await copyCommand()
      await visit.page.waitForTimeout(QUIET_MILLISECONDS)

      expect(await findBanner().count()).toBe(0)
      expect(visit.requests).toEqual([])
      expect(await listKeptByService()).toEqual([])
    },
  )

  test('the cookie settings lead to the privacy page before any answer', async () => {
    await startVisit({})
    await findInBanner('Cookie settings').click()
    await findBanner().getByRole('link', { name: 'Privacy' }).click()
    await visit.page.waitForURL('**/privacy')

    await visit.page
      .getByRole('heading', { name: 'Privacy', level: 1 })
      .waitFor()
    expect(await findBanner().count()).toBe(1)
    expect(visit.requests).toEqual([])
  })
})
