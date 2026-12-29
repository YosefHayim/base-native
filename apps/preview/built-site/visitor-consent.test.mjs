import { afterAll, afterEach, beforeAll, describe, expect, test } from 'vitest'

import { PURPOSES_EDITION } from '../src/consent/purposes.ts'
import { PROJECT_KEY } from '../src/statistics/settings.ts'
import { SUPPORT_PAGE } from '../src/support/support-page.ts'
import { openBuiltSite } from './open-built-site.mjs'

const BUILT_KEY = `<meta content="${PROJECT_KEY}" name="statistics-project-key"/>`
const TEST_KEY =
  '<meta content="phc_made_up_for_this_test" name="statistics-project-key"/>'

const BUILT_SUPPORT_PAGE = `<meta content="${SUPPORT_PAGE}" name="support-page"/>`
const TEST_SUPPORT_ADDRESS = 'https://github.com/sponsors/made-up-for-this-test'

// The campaign may be counted. The number of an ad and the typed words may not.
const CAMPAIGN_PAGE =
  '/components/button?utm_source=letter&gclid=ad-number&q=typed-here'
const SEARCH_PAGE = 'https://www.google.com/search?q=typed-there'
const PRIVATE_WORDS = [
  'ad-number',
  'typed-here',
  'typed-there',
  'gclid',
  'google.com/search',
]

const SLOW_PICTURE = '/slow-picture.png'

// Long enough for a script or an event that should not be there.
const QUIET_MILLISECONDS = 1500
const LONGEST_VISIT_MILLISECONDS = 60_000

// By itself PostHog tries a failed event again after 3 to 6 seconds.
const LONGER_THAN_A_RETRY_MILLISECONDS = 12_000

const VISITOR_NOTE = 'touchmade-visitor'
const ANSWER_NOTE = 'touchmade-consent'
const ONE_DAY = 24 * 60 * 60 * 1000

// Whoever adds a detail here also adds it to the privacy page.
const detailsOfEveryEvent = [
  '$browser',
  '$browser_version',
  '$current_url',
  '$device_type',
  '$geoip_disable',
  '$host',
  '$ip',
  '$lib',
  '$lib_version',
  '$os',
  '$os_version',
  '$pathname',
  '$process_person_profile',
  '$session_id',
  '$window_id',
]

const detailsOfVisits = [
  '$browser_language',
  '$pageview_id',
  '$referring_domain',
  '$screen_height',
  '$screen_width',
  '$timezone',
  '$viewport_height',
  '$viewport_width',
]

// Around the details stand the name, the moment, the number of the visitor and
// the key of the project.
const partsOfEvent = [
  'api_key',
  'distinct_id',
  'event',
  'properties',
  'timestamp',
]

let site
let visit

beforeAll(async function openSite() {
  site = await openBuiltSite()
})

afterAll(async function closeSite() {
  await site.close()
})

afterEach(async function endVisit() {
  // A page may still be on its way while the visitor leaves.
  await visit.context.unrouteAll({ behavior: 'ignoreErrors' })
  await visit.context.close()
})

// One new visitor, with a made-up PostHog instead of the real one.
async function startVisit({
  firstPage = CAMPAIGN_PAGE,
  hasTestKey = true,
  service = 'open',
  refusal = 'none',
  savedAnswer = null,
  hasStorage = true,
  isSlow = false,
  supportAddress = '',
  colorScheme = 'light',
  reducedMotion = 'no-preference',
}) {
  const context = await site.browser.newContext({
    colorScheme,
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140.0',
  })
  const page = await context.newPage()
  const requests = []
  const sentHeaders = []
  const events = []
  const failures = []

  // While this picture is on its way, the page is still loading.
  const slowPicture = Promise.withResolvers()

  page.on('pageerror', function noteFailure(error) {
    failures.push(error.message)
  })

  // PostHog leaves out robots, and this browser says that it is one.
  await page.addInitScript(function lookLikeVisitor() {
    Object.defineProperty(navigator, 'webdriver', { value: false })
    Object.defineProperty(navigator, 'userAgentData', { value: null })
  })

  await page.addInitScript(noteEverythingWritten)

  if (refusal == 'privacy control') {
    await page.addInitScript(function refuseInBrowser() {
      Object.defineProperty(navigator, 'globalPrivacyControl', { value: true })
    })
  }

  if (refusal == 'do not track') {
    await page.addInitScript(function refuseInBrowser() {
      Object.defineProperty(navigator, 'doNotTrack', { value: '1' })
    })
  }

  if (savedAnswer != null) {
    await page.addInitScript(
      function keepOldAnswer([noteName, note]) {
        localStorage.setItem(noteName, note)
      },
      [ANSWER_NOTE, savedAnswer],
    )
  }

  if (hasStorage == false) {
    await page.addInitScript(function blockStorage() {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Blocked for this test', 'SecurityError')
        },
      })
    })
  }

  await context.route('**/*', async function answerRequest(route) {
    const request = route.request()

    if (request.url().includes('posthog.com')) {
      requests.push(request.url())
      sentHeaders.push(await request.allHeaders())
      events.push(request.postDataJSON())

      // It never answers.
      if (service == 'silent') {
        return
      }

      if (service == 'blocked') {
        await route.abort()

        return
      }

      if (service == 'broken') {
        await route.fulfill({ status: 500 })

        return
      }

      await route.fulfill({ json: { status: 1 } })

      return
    }

    if (request.url().endsWith(SLOW_PICTURE)) {
      await slowPicture.promise
      await route.abort()

      return
    }

    if (request.resourceType() == 'document' && hasTestKey) {
      const response = await route.fetch()
      const builtPage = await response.text()
      const testSupportPage = `<meta content="${supportAddress}" name="support-page"/>`
      const testPage = builtPage
        .replace(BUILT_KEY, TEST_KEY)
        .replace(BUILT_SUPPORT_PAGE, testSupportPage)

      await route.fulfill({
        response,
        body: addSlowPicture(testPage),
      })

      return
    }

    await route.continue()
  })

  function addSlowPicture(testPage) {
    if (visit.isSlow == false) {
      return testPage
    }

    return testPage.replace('</body>', `<img src="${SLOW_PICTURE}"></body>`)
  }

  visit = {
    context,
    page,
    requests,
    sentHeaders,
    events,
    failures,
    isSlow,
    finishLoading: slowPicture.resolve,
  }

  await page.goto(`${site.address}${firstPage}`, {
    referer: SEARCH_PAGE,
    waitUntil: 'commit',
  })

  if (isSlow == false) {
    await page.waitForLoadState('load')
  }

  await page.waitForTimeout(QUIET_MILLISECONDS)

  return visit
}

// Runs in the browser, before the website. A word that is written and removed
// again was still there for a moment, so every single write is noted.
function noteEverythingWritten() {
  const written = []
  const writeNote = Storage.prototype.setItem
  const cookies = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')

  window.everythingWritten = written

  Storage.prototype.setItem = function noteAndWrite(name, note) {
    written.push(`${name}=${note}`)
    writeNote.call(this, name, note)
  }

  Object.defineProperty(document, 'cookie', {
    get() {
      return cookies.get.call(document)
    },
    set(cookie) {
      written.push(cookie)
      cookies.set.call(document, cookie)
    },
  })
}

async function readEverythingWritten() {
  const written = await visit.page.evaluate(function readWritten() {
    return window.everythingWritten
  })

  return written.map(decodeURIComponent).join('\n')
}

function expectNoPrivateWords(text) {
  for (const word of PRIVATE_WORDS) {
    expect(text).not.toContain(word)
  }
}

function listDetails(eventName) {
  const event = visit.events.find(function hasName(sentEvent) {
    return sentEvent.event == eventName
  })

  return Object.keys(event.properties).sort()
}

async function allowOnly(purposeName) {
  await findInBanner('Cookie settings').click()
  await findBanner().getByRole('switch', { name: purposeName }).click()
  await pressAnswer('Save this choice')
}

async function readKeptNumber() {
  return await visit.page.evaluate(function readNote(noteName) {
    return localStorage.getItem(noteName)
  }, VISITOR_NOTE)
}

async function listKeptByService() {
  const cookies = await visit.context.cookies()
  const cookieNames = cookies.map(function readName(cookie) {
    return cookie.name
  })

  const noteNames = await visit.page.evaluate(function listNotes() {
    return [...Object.keys(localStorage), ...Object.keys(sessionStorage)]
  })

  return [...cookieNames, ...noteNames].filter(function isOfService(name) {
    return (
      name.includes('ph_') || name.includes('posthog') || name == VISITOR_NOTE
    )
  })
}

function listEventNames() {
  return visit.events.map(function readName(event) {
    return event.event
  })
}

function findBanner() {
  return visit.page.getByRole('dialog', { name: 'Cookies' })
}

function findInBanner(name) {
  return findBanner().getByRole('button', { name, exact: true })
}

function isQuestionVisible() {
  return findInBanner('No').isVisible()
}

async function waitUntilBannerIsGone() {
  await visit.page.mouse.move(5, 5)
  await visit.page.locator('.consent-card').waitFor({ state: 'detached' })
}

async function pressAnswer(name) {
  await findInBanner(name).click()
  await waitUntilBannerIsGone()
}

async function openSettingsFromFooter() {
  await visit.page
    .getByRole('contentinfo')
    .getByRole('button', { name: 'Cookie settings' })
    .click()
}

async function copyCommand() {
  await visit.page
    .getByRole('button', { name: 'Copy the command' })
    .first()
    .click()
}

async function waitForEvent(name) {
  await expect.poll(listEventNames, { timeout: 10_000 }).toContain(name)
}

async function goToOtherPage() {
  await visit.page.locator('a[href="/getting-started"]:visible').first().click()
  await visit.page.waitForURL('**/getting-started')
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

describe('counting visitors', { timeout: LONGEST_VISIT_MILLISECONDS }, () => {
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

  test('after an OK the visit, its campaign and a copied command are counted', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await copyCommand()
    await waitForEvent('command_copied')

    const [pageView] = visit.events

    expect(pageView.properties.utm_source).toBe('letter')
    expect(pageView.properties.$pathname).toBe('/components/button')
    expect(listEventNames()).toEqual(['$pageview', 'command_copied'])

    await goToOtherPage()

    await expect
      .poll(listEventNames, { timeout: 10_000 })
      .toEqual(['$pageview', 'command_copied', '$pageview'])
  })

  test('after an OK typed words and the number of an ad are never written or sent', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await copyCommand()
    await waitForEvent('command_copied')
    await goToOtherPage()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expectNoPrivateWords(await readEverythingWritten())
    expectNoPrivateWords(JSON.stringify(visit.events))
    expectNoPrivateWords(JSON.stringify(visit.sentHeaders))
    expectNoPrivateWords(visit.requests.join('\n'))
  })

  test('an OK keeps one random number in the browser, and no cookie', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    const number = await readKeptNumber()

    expect(visit.events[0].distinct_id).toBe(number)
    expect(await visit.context.cookies()).toEqual([])
    expect(await listKeptByService()).toEqual([VISITOR_NOTE])

    await visit.page.reload()
    await expect.poll(listEventNames, { timeout: 10_000 }).toHaveLength(2)

    expect(visit.events[1].distinct_id).toBe(number)
    expect(await readKeptNumber()).toBe(number)
  })

  test('only the details on the privacy page are sent', async () => {
    await startVisit({})
    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await copyCommand()
    await waitForEvent('command_copied')

    const allDetails = [...detailsOfEveryEvent, ...detailsOfVisits]

    expect(listDetails('$pageview')).toEqual(
      [...allDetails, 'utm_source'].sort(),
    )
    expect(listDetails('command_copied')).toEqual(
      [...allDetails, 'command'].sort(),
    )
    expect(visit.events[0].properties.$referring_domain).toBe('www.google.com')

    for (const event of visit.events) {
      expect(Object.keys(event).sort()).toEqual(partsOfEvent)
    }
  })

  test('who allows only visits is not counted for what gets used', async () => {
    await startVisit({})
    await findInBanner('Cookie settings').click()

    const switches = findBanner().getByRole('switch')

    expect(await switches.first().isChecked()).toBe(false)
    expect(await switches.last().isChecked()).toBe(false)

    await switches.first().click()
    await pressAnswer('Save this choice')
    await waitForEvent('$pageview')
    await copyCommand()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])
  })

  test('who allows only what gets used sends no visit and no source', async () => {
    await startVisit({})
    await allowOnly('What gets used')
    await copyCommand()
    await waitForEvent('command_copied')
    await goToOtherPage()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    const written = await readEverythingWritten()

    expect(listEventNames()).toEqual(['command_copied'])
    expect(listDetails('command_copied')).toEqual(
      [...detailsOfEveryEvent, 'command'].sort(),
    )
    expectNoPrivateWords(written)
    expect(written).not.toContain('letter')
    expect(JSON.stringify(visit.events)).not.toContain('letter')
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

  test('a campaign word that is no plain word stays here, and the visit counts', async () => {
    await startVisit({
      firstPage:
        '/components/button?utm_source=http-banner&utm_medium=https%3A%2F%2Fother.example%2Fjo&utm_content=jo%40example.com&utm_campaign=054-123-4567&utm_term=shoes',
    })
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    const [pageView] = visit.events
    const campaignNames = Object.keys(pageView.properties).filter(
      function isOfCampaign(name) {
        return name.startsWith('utm_')
      },
    )

    expect(campaignNames).toEqual(['utm_source'])
    expect(pageView.properties.utm_source).toBe('http-banner')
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

  test('without storage a No counts nothing and an OK counts this page', async () => {
    await startVisit({ firstPage: '/getting-started', hasStorage: false })
    await pressAnswer('No')
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(visit.requests).toEqual([])

    await openSettingsFromFooter()
    await pressAnswer('OK')
    await waitForEvent('$pageview')

    expect(visit.failures).toEqual([])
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

  test('a component in the preview card of the list neither asks nor counts', async () => {
    await startVisit({ firstPage: '/components/button' })
    await visit.page.setViewportSize({ width: 1440, height: 900 })

    const rowOfPlayButton = visit.page.locator(
      '#docs-list a[href="/components/play-button"]',
    )
    const cardWithPiece = visit.page
      .frameLocator('#preview-card iframe >> nth=0')
      .locator('#piece')

    await rowOfPlayButton.hover()
    await cardWithPiece.waitFor()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    const questionInCard = visit.page
      .frameLocator('#preview-card iframe >> nth=0')
      .locator('.consent-card')

    expect(await questionInCard.count()).toBe(0)

    await pressAnswer('OK')
    await waitForEvent('$pageview')
    await rowOfPlayButton.hover()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(listEventNames()).toEqual(['$pageview'])
  })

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

  test('the website works when the service is blocked', async () => {
    await startVisit({ service: 'blocked' })
    await pressAnswer('OK')
    await copyCommand()
    await goToOtherPage()
    await visit.page.waitForTimeout(QUIET_MILLISECONDS)

    expect(visit.requests).not.toEqual([])
    expect(visit.failures).toEqual([])
  })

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

  test('support is asked for once in 90 days, and leaves by itself', async () => {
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
