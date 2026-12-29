import { describe, expect, test } from 'vitest'

import { PURPOSES_EDITION } from '../src/consent/purposes.ts'
import {
  ANSWER_NOTE,
  copyCommand,
  findBanner,
  findInBanner,
  LONGEST_VISIT_MILLISECONDS,
  listEventNames,
  listKeptByService,
  ONE_DAY,
  openSettingsFromFooter,
  openSiteForVisitors,
  pressAnswer,
  QUIET_MILLISECONDS,
  readKeptNumber,
  site,
  startVisit,
  VISITOR_NOTE,
  visit,
  waitForEvent,
} from './visitor.mjs'

// By itself PostHog tries a failed event again after 3 to 6 seconds.
const LONGER_THAN_A_RETRY_MILLISECONDS = 12_000

openSiteForVisitors()

describe('an answer that changes', {
  timeout: LONGEST_VISIT_MILLISECONDS,
}, () => {
  test('an OK that ends while the page is open counts nothing more', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    await visit.page.evaluate(function jumpAhead(milliseconds) {
      const readNow = Date.now

      Date.now = function readLaterNow() {
        return readNow() + milliseconds
      }
    }, 184 * ONE_DAY)

    await copyCommand()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])
  })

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

  test('a No removes the number at once, also while the page still loads', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    visit.isSlow = true
    await visit.page.goto(`${site.address}/privacy`, { waitUntil: 'commit' })
    await openSettingsFromFooter()

    expect(await listKeptByService()).toEqual([VISITOR_NOTE])

    await findInBanner('No').click()

    expect(await listKeptByService()).toEqual([])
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

  test('a No stops a count that is still on its way', async () => {
    await startVisit({ service: 'silent' })

    const stoppedRequest = visit.page.waitForEvent('requestfailed', {
      predicate: function isOfService(request) {
        return request.url().includes('posthog.com')
      },
    })

    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await openSettingsFromFooter()
    await findInBanner('No').click()

    const request = await stoppedRequest

    expect(request.failure().errorText).toBe('net::ERR_ABORTED')
    expect(visit.failures).toEqual([])
  })

  test('what happened before a No is not sent after a later OK', async () => {
    await startVisit({ isSlow: true })
    await pressAnswer('OK')
    await copyCommand()
    await openSettingsFromFooter()
    await pressAnswer('No')
    await openSettingsFromFooter()
    await pressAnswer('OK')
    visit.finishLoading()
    await waitForEvent('$pageview')
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])
  })

  test('an OK after a No counts again, as somebody new', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await openSettingsFromFooter()
    await pressAnswer('No')
    await openSettingsFromFooter()
    await pressAnswer('OK')
    await expect.poll(listEventNames, { timeout: 10_000 }).toHaveLength(2)

    const [firstVisit, secondVisit] = visit.events

    expect(secondVisit.distinct_id).not.toBe(firstVisit.distinct_id)
    expect(secondVisit.properties.$session_id).not.toBe(
      firstVisit.properties.$session_id,
    )
    expect(await readKeptNumber()).toBe(secondVisit.distinct_id)
  })

  test('a page that comes back with the Back button knows a No of another tab', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    // A page that sleeps gets no message about what another tab has written.
    await visit.page.evaluate(
      function comeBack([noteName, note]) {
        localStorage.setItem(noteName, note)
        window.dispatchEvent(
          new PageTransitionEvent('pageshow', { persisted: true }),
        )
      },
      [ANSWER_NOTE, `${PURPOSES_EDITION}|${Date.now()}|`],
    )
    await copyCommand()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])
    expect(await listKeptByService()).toEqual([])
  })

  test('a No that the browser cannot keep still ends the older OK', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await visit.page.evaluate(function fillStorage(noteName) {
      const setItem = Storage.prototype.setItem

      Storage.prototype.setItem = function keepNote(name, note) {
        if (name == noteName) {
          throw new DOMException('The storage is full.', 'QuotaExceededError')
        }

        setItem.call(this, name, note)
      }
    }, ANSWER_NOTE)
    await openSettingsFromFooter()
    await pressAnswer('No')
    await copyCommand()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])

    await visit.page.reload()
    await findInBanner('No').waitFor()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])
    expect(await listKeptByService()).toEqual([])
  })

  test('taking an OK back stops the counting and removes the number', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    await openSettingsFromFooter()
    await pressAnswer('No')

    const countBefore = visit.requests.length

    await copyCommand()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(await listKeptByService()).toEqual([])

    await visit.page.reload()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(visit.requests.length).toBe(countBefore)
    expect(await listKeptByService()).toEqual([])
    expect(await findBanner().count()).toBe(0)
  })

  test('a No in one tab stops the counting in the other tab', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    const firstTab = visit.page

    visit.page = await visit.context.newPage()
    await visit.page.goto(`${site.address}/privacy`)
    await openSettingsFromFooter()
    await pressAnswer('No')

    visit.page = firstTab
    await visit.page.bringToFront()

    const countBefore = visit.requests.length

    await copyCommand()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(visit.requests.length).toBe(countBefore)
    expect(await listKeptByService()).toEqual([])
  })
})
