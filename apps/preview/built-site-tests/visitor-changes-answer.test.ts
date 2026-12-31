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
} from './visitor.ts'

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

    expect(request.failure()?.errorText).toBe('net::ERR_ABORTED')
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

    if (firstVisit == undefined || secondVisit == undefined) {
      throw new Error('Two visits were to be counted')
    }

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

    const noteOfOtherTab: [string, string] = [
      ANSWER_NOTE,
      `${PURPOSES_EDITION}|${Date.now()}|`,
    ]

    // A page that sleeps gets no message about what another tab has written.
    await visit.page.evaluate(function comeBack([noteName, note]) {
      localStorage.setItem(noteName, note)
      window.dispatchEvent(
        new PageTransitionEvent('pageshow', { persisted: true }),
      )
    }, noteOfOtherTab)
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
