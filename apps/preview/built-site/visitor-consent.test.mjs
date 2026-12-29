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
  openSettingsFromFooter,
  openSiteForVisitors,
  QUIET_MILLISECONDS,
  startVisit,
  TEST_SUPPORT_ADDRESS,
  VISITOR_NOTE,
  visit,
  waitUntilBannerIsGone,
} from './visitor.mjs'

openSiteForVisitors()

function isQuestionVisible() {
  return findInBanner('No').isVisible()
}

// Runs in the browser. Everything that could make one answer look better.
function readLooksOfAnswer(answer) {
  const { width, height } = answer.getBoundingClientRect()
  const parts = [answer, ...answer.querySelectorAll('*')]

  const partLooks = parts.map(function readLook(part) {
    const look = getComputedStyle(part)

    return [
      look.backgroundColor,
      look.borderColor,
      look.borderWidth,
      look.boxShadow,
      look.color,
      look.fontSize,
      look.fontWeight,
      look.opacity,
    ]
  })

  return { width, height, partLooks }
}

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

  test.for(['light', 'dark'])(
    'No and OK are the same size and look the same in %s',
    async (colorScheme) => {
      await startVisit({ colorScheme })
      await visit.page.mouse.move(5, 5)

      const looksOfNo = await findInBanner('No').evaluate(readLooksOfAnswer)
      const looksOfOk = await findInBanner('OK').evaluate(readLooksOfAnswer)

      expect(looksOfNo.height).toBeGreaterThanOrEqual(44)
      expect(looksOfOk).toEqual(looksOfNo)
    },
  )

  test('after a No nothing is sent and nobody is asked again', async () => {
    await startVisit({ supportAddress: TEST_SUPPORT_ADDRESS })
    await findInBanner('No').click()
    await findBanner().getByText('Fine, nothing is counted').waitFor()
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

  test.for(['privacy control', 'do not track'])(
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

  test.each([
    { width: 1024, height: 768 },
    { width: 1440, height: 900 },
  ])(
    'at $width wide the question covers neither the dock nor the preview card',
    async (windowSize) => {
      await startVisit({ firstPage: '/components/button' })
      await visit.page.setViewportSize(windowSize)
      await visit.page.waitForTimeout(QUIET_MILLISECONDS)

      const question = await findBanner().boundingBox()
      const dock = await visit.page.locator('#stage-dock').boundingBox()

      expect(dock.y + dock.height).toBeLessThanOrEqual(question.y)

      // In a narrow window there is no preview card.
      if (windowSize.width == 1024) {
        return
      }

      await visit.page
        .locator('#docs-list a[href="/components/play-button"]')
        .hover()
      await visit.page
        .locator('#preview-card[data-open=true] #preview-paper')
        .waitFor()
      await visit.page.waitForTimeout(QUIET_MILLISECONDS)

      const card = await visit.page.locator('#preview-paper').boundingBox()

      expect(card.y + card.height).toBeLessThanOrEqual(question.y)
    },
  )

  test.each([390, 1024])(
    'at %i wide the question waits while the list of components is open',
    async (width) => {
      await startVisit({ firstPage: '/components/button' })
      await visit.page.setViewportSize({ width, height: 800 })
      await visit.page
        .getByRole('button', { name: 'Open the list of components' })
        .click()

      await expect.poll(isQuestionVisible).toBe(false)

      await visit.page
        .getByRole('button', { name: 'Close the list of components' })
        .click()

      await expect.poll(isQuestionVisible).toBe(true)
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

describe('the thank you', { timeout: LONGEST_VISIT_MILLISECONDS }, () => {
  test('without a page for support an OK ends with the thank you', async () => {
    await startVisit({})
    await findInBanner('OK').click()
    await findBanner().getByText('Thank you for helping us').waitFor()
    await waitUntilBannerIsGone()

    const askedAt = await visit.page.evaluate(function readSupportNote() {
      return localStorage.getItem('touchmade-support-asked-at')
    })

    expect(askedAt).toBe(null)
  })

  test('support is asked for once ever, and leaves by itself', async () => {
    await startVisit({ supportAddress: TEST_SUPPORT_ADDRESS })
    await findInBanner('OK').click()

    const supportLink = findBanner().getByRole('link', { name: 'Support us' })

    await supportLink.waitFor()
    expect(await supportLink.getAttribute('href')).toBe(TEST_SUPPORT_ADDRESS)
    await waitUntilBannerIsGone()

    await visit.page.reload()
    await openSettingsFromFooter()
    await findInBanner('OK').click()
    await findBanner().getByText('Thank you for helping us').waitFor()
    await visit.page.waitForTimeout(3500)
    expect(await supportLink.count()).toBe(0)
  })

  test('the question for support stays while somebody points at it', async () => {
    await startVisit({ supportAddress: TEST_SUPPORT_ADDRESS })
    await findInBanner('OK').click()

    const supportLink = findBanner().getByRole('link', { name: 'Support us' })

    await supportLink.hover()
    await visit.page.waitForTimeout(9500)
    expect(await supportLink.isVisible()).toBe(true)

    await findInBanner('Close').click()
    await waitUntilBannerIsGone()
  })

  test('with less motion there is a thank you and no flying heart', async () => {
    await startVisit({ reducedMotion: 'reduce' })
    await findInBanner('OK').click()
    await findBanner().getByText('Thank you for helping us').waitFor()

    const flyingHeart = visit.page.locator('.consent-rising-heart').first()

    expect(await flyingHeart.isVisible()).toBe(false)
    await waitUntilBannerIsGone()
  })
})
