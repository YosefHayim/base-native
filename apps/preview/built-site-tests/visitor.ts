import type { BrowserContext, Page } from 'playwright'
import { afterAll, afterEach, beforeAll, expect } from 'vitest'
import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'
import { PROJECT_KEY } from '../src/statistics/settings.ts'
import { SUPPORT_PAGE } from '../src/support/support-page.ts'

declare global {
  interface Window {
    everythingWritten: string[]
  }
}

// What PostHog is sent for one event, as far as the tests read it.
interface SentEvent {
  event: string
  distinct_id: string
  properties: {
    $pathname?: string
    $referring_domain?: string
    $session_id?: string
    utm_source?: string
  }
}

interface Visit {
  context: BrowserContext
  page: Page
  requests: string[]
  sentHeaders: Record<string, string>[]
  events: SentEvent[]
  failures: string[]
  isSlow: boolean
  finishLoading: () => void
}

interface VisitChoices {
  firstPage?: string
  hasTestKey?: boolean
  service?: 'open' | 'silent' | 'blocked' | 'broken'
  refusal?: 'none' | 'privacy control' | 'do not track'
  savedAnswer?: string | null
  hasStorage?: boolean
  isSlow?: boolean
  supportAddress?: string
  colorScheme?: 'light' | 'dark'
  reducedMotion?: 'no-preference' | 'reduce'
}

const BUILT_KEY = `<meta content="${PROJECT_KEY}" name="statistics-project-key"/>`
const TEST_KEY =
  '<meta content="phc_made_up_for_this_test" name="statistics-project-key"/>'

const BUILT_SUPPORT_PAGE = `<meta content="${SUPPORT_PAGE}" name="support-page"/>`
export const TEST_SUPPORT_ADDRESS =
  'https://github.com/sponsors/made-up-for-this-test'

// The campaign may be counted. The number of an ad and the typed words may not.
const CAMPAIGN_PAGE =
  '/components/button?utm_source=letter&gclid=ad-number&q=typed-here'
const SEARCH_PAGE = 'https://www.google.com/search?q=typed-there'
const SLOW_PICTURE = '/slow-picture.png'

// Long enough for a script or an event that should not be there.
export const QUIET_MILLISECONDS = 1500
export const LONGEST_VISIT_MILLISECONDS = 60_000

export const VISITOR_NOTE = 'touchmade-visitor'
export const ANSWER_NOTE = 'touchmade-consent'
export const ONE_DAY = 24 * 60 * 60 * 1000

// The site and the visitor of the test that is running.
export let site: BuiltSite
export let visit: Visit

// Each file of tests calls this once.
export function openSiteForVisitors() {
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
}

// One new visitor, with a made-up PostHog instead of the real one.
export async function startVisit({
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
}: VisitChoices) {
  const context = await site.browser.newContext({
    colorScheme,
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion,
    userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/140.0',
  })
  const page = await context.newPage()
  const requests: string[] = []
  const sentHeaders: Record<string, string>[] = []
  const events: SentEvent[] = []
  const failures: string[] = []

  // While this picture is on its way, the page is still loading.
  const slowPicture = Promise.withResolvers<void>()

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
    const oldNote: [string, string] = [ANSWER_NOTE, savedAnswer]

    await page.addInitScript(function keepOldAnswer([noteName, note]) {
      localStorage.setItem(noteName, note)
    }, oldNote)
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

  function addSlowPicture(testPage: string) {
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
  const written: string[] = []
  const writeNote = Storage.prototype.setItem
  const cookies = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie')
  const readCookie = cookies?.get
  const writeCookie = cookies?.set

  if (readCookie == undefined || writeCookie == undefined) {
    throw new Error('This browser has no cookie setting to watch')
  }

  window.everythingWritten = written

  Storage.prototype.setItem = function noteAndWrite(name, note) {
    written.push(`${name}=${note}`)
    writeNote.call(this, name, note)
  }

  Object.defineProperty(document, 'cookie', {
    get() {
      return readCookie.call(document)
    },
    set(cookie: string) {
      written.push(cookie)
      writeCookie.call(document, cookie)
    },
  })
}

export async function readKeptNumber() {
  return await visit.page.evaluate(function readNote(noteName) {
    return localStorage.getItem(noteName)
  }, VISITOR_NOTE)
}

export async function listKeptByService() {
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

export function listEventNames() {
  return visit.events.map(function readName(event) {
    return event.event
  })
}

export function findBanner() {
  return visit.page.getByRole('dialog', { name: 'Cookies' })
}

export function findInBanner(name: string) {
  return findBanner().getByRole('button', { name, exact: true })
}

export async function waitUntilBannerIsGone() {
  await visit.page.mouse.move(5, 5)
  await visit.page.locator('.consent-card').waitFor({ state: 'detached' })
}

export async function pressAnswer(name: string) {
  await findInBanner(name).click()
  await waitUntilBannerIsGone()
}

export async function openSettingsFromFooter() {
  await visit.page
    .getByRole('contentinfo')
    .getByRole('button', { name: 'Cookie settings' })
    .click()
}

export async function copyCommand() {
  await visit.page
    .getByRole('button', { name: 'Copy the command' })
    .first()
    .click()
}

export async function waitForEvent(name: string) {
  await expect.poll(listEventNames, { timeout: 10_000 }).toContain(name)
}

export async function goToOtherPage() {
  await visit.page.locator('a[href="/getting-started"]:visible').first().click()
  await visit.page.waitForURL('**/getting-started')
}
