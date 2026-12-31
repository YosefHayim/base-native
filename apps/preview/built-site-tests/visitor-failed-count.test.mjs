import { describe, expect, test } from 'vitest'

import {
  findBanner,
  findInBanner,
  LONGEST_VISIT_MILLISECONDS,
  listEventNames,
  openSettingsFromFooter,
  openSiteForVisitors,
  pressAnswer,
  startVisit,
  visit,
  waitForEvent,
} from './visitor.mjs'

// By itself PostHog tries a failed event again after 3 to 6 seconds.
const LONGER_THAN_A_RETRY_MILLISECONDS = 12_000

openSiteForVisitors()

describe('a count that failed', { timeout: LONGEST_VISIT_MILLISECONDS }, () => {
  test('an event that failed is not tried again after a No', async () => {
    await startVisit({ service: 'broken' })
    await pressAnswer('OK')
    await expect
      .poll(
        function countRequests() {
          return visit.requests.length
        },
        { timeout: 10_000 },
      )
      .toBeGreaterThan(0)

    await openSettingsFromFooter()
    await findInBanner('No').click()

    const countBefore = visit.requests.length

    await visit.page.waitForTimeout(LONGER_THAN_A_RETRY_MILLISECONDS)

    expect(visit.requests.length).toBe(countBefore)
  })

  test('without an OK for visits a visit that failed is not sent again', async () => {
    await startVisit({ service: 'broken' })
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await openSettingsFromFooter()
    await findBanner().getByRole('switch', { name: 'Visits' }).click()
    await findInBanner('Save this choice').click()

    const countBefore = visit.requests.length

    await visit.page.waitForTimeout(LONGER_THAN_A_RETRY_MILLISECONDS)

    expect(visit.requests.length).toBe(countBefore)
  })

  test('an OK right after a No does not send again what failed before', async () => {
    await startVisit({ service: 'broken' })
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await openSettingsFromFooter()
    await pressAnswer('No')
    await openSettingsFromFooter()
    await findInBanner('OK').click()
    await expect.poll(listEventNames, { timeout: 10_000 }).toHaveLength(2)
    await visit.page.waitForTimeout(LONGER_THAN_A_RETRY_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview', '$pageview'])
  })
})
