import { describe, expect, test } from 'vitest'

import {
  findBanner,
  findInBanner,
  LONGEST_VISIT_MILLISECONDS,
  openSiteForVisitors,
  QUIET_MILLISECONDS,
  startVisit,
  TEST_SUPPORT_ADDRESS,
  visit,
  waitUntilBannerIsGone,
} from './visitor.ts'

openSiteForVisitors()

function isQuestionVisible() {
  return findInBanner('No').isVisible()
}

// Runs in the browser. Everything that could make one answer look better.
function readLooksOfAnswer(answer: Element) {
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

describe('the question on the page', {
  timeout: LONGEST_VISIT_MILLISECONDS,
}, () => {
  test.for<'light' | 'dark'>(['light', 'dark'])(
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

      if (question == null || dock == null) {
        throw new Error('The question or the dock cannot be seen')
      }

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

      if (card == null) {
        throw new Error('The preview card cannot be seen')
      }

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
})

describe('the thank you', { timeout: LONGEST_VISIT_MILLISECONDS }, () => {
  test('an OK ends with the thank you, and never asks for support', async () => {
    await startVisit({ supportAddress: TEST_SUPPORT_ADDRESS })
    await findInBanner('OK').click()
    await findBanner().getByText('Thank you for helping us').waitFor()
    await waitUntilBannerIsGone()

    const askedAt = await visit.page.evaluate(function readSupportNote() {
      return localStorage.getItem('touchmade-support-asked-at')
    })

    expect(askedAt).toBe(null)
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
