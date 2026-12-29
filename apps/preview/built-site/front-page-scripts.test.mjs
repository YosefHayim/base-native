import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const laptop = { width: 1440, height: 900 }
// Shows more parts than the build has drawn.
const wideWindow = { width: 1920, height: 900 }
const SCRIPT_FOLDER = '**/_expo/static/js/web'
const TIME_TO_OPEN = 1000

// Letters are a little wider or narrower at some sizes.
const ROUNDING = 5

// One stands in the window when the page opens, so the build drew a picture of
// it. The other is far down the row, and its place is empty until it is there.
const lateParts = [
  { name: 'Checkout screen', files: `${SCRIPT_FOLDER}/checkout-phone-*` },
  { name: 'Profile screen', files: `${SCRIPT_FOLDER}/profile-phone-*` },
]

const waysToLeave = [
  {
    wayToLeave: 'pressed Escape',
    leave(page) {
      return page.keyboard.press('Escape')
    },
  },
  {
    wayToLeave: 'went on with Tab',
    leave(page) {
      return page.keyboard.press('Tab')
    },
  },
  {
    wayToLeave: 'scrolled down',
    async leave(page) {
      await page.mouse.move(700, 200)
      await page.mouse.wheel(0, 500)
    },
  },
]

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openEmptyPage(viewport) {
  const page = await site.browser.newPage({ viewport })

  await page.addInitScript(function noteShifts() {
    window.shiftedBy = 0

    new PerformanceObserver(function addShifts(shifts) {
      for (const shift of shifts.getEntries()) {
        window.shiftedBy += shift.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })

  return page
}

async function openFrontPage(page) {
  await page.goto(site.address)
  await page.locator('#forward').waitFor({ state: 'attached' })
}

async function pressPart(page, name) {
  await page.getByRole('button', { name: `Try ${name}` }).focus()
  await page.keyboard.press('Enter')
}

function readHeights(slot) {
  return {
    place: slot.getBoundingClientRect().height,
    part: slot.querySelector('[data-body]').getBoundingClientRect().height,
  }
}

// Outside the window, a part may still be on its way.
function countEmptyParts() {
  const bodies = [...document.querySelectorAll('[data-body]')]

  return bodies.filter(function isSeenAndEmpty(body) {
    const { left, right } = body.getBoundingClientRect()
    const isSeen =
      body.checkVisibility() && right > 0 && left < window.innerWidth

    return isSeen && body.childElementCount == 0
  }).length
}

// React leaves its marks on every element that it looks after. A picture from
// the build has none, and a press on it does nothing.
function hasLivingButton(stage) {
  const buttons = [...stage.querySelectorAll('[data-body] button')]

  return buttons.some(function isAlive(button) {
    return Object.keys(button).some(function isMark(name) {
      return name.startsWith('__react')
    })
  })
}

async function waitUntilAlive(stage) {
  await stage.waitFor()
  await expect
    .poll(function isAlive() {
      return stage.evaluate(hasLivingButton)
    })
    .toBe(true)
}

function describeLateScripts() {
  beforeAll(openSite, 60_000)
  afterAll(closeSite)

  test.each(lateParts)(
    '$name keeps its place while its script loads, and comes forward once it can be used',
    async function opensWhenItIsThere({ name, files }) {
      const page = await openEmptyPage(laptop)
      const { promise: isReleased, resolve: release } = Promise.withResolvers()

      await page.route(files, async function sendLater(route) {
        await isReleased
        await route.continue()
      })
      await openFrontPage(page)
      await pressPart(page, name)
      await page.waitForTimeout(TIME_TO_OPEN)

      const stage = page.getByRole('dialog', { name })
      const slot = page.getByRole('button', { name: `Try ${name}` })

      // A part far down the row wakes up when the page has time for it.
      await slot.locator('[data-body]').waitFor({ state: 'attached' })

      const { place, part } = await slot.evaluate(readHeights)

      expect(await stage.count()).toBe(0)
      expect(Math.abs(place - part)).toBeLessThanOrEqual(ROUNDING)

      release()
      await waitUntilAlive(stage)

      expect(
        await page.evaluate(function readShift() {
          return window.shiftedBy
        }),
      ).toBeLessThan(0.01)
      await page.close()
    },
    30_000,
  )

  test.each(waysToLeave)(
    'a part that was still loading stays in its row after somebody $wayToLeave',
    async function staysAfterLeaving({ leave }) {
      const page = await openEmptyPage(laptop)
      const { promise: isReleased, resolve: release } = Promise.withResolvers()
      const [{ name, files }] = lateParts

      await page.route(files, async function sendLater(route) {
        await isReleased
        await route.continue()
      })
      await openFrontPage(page)
      await pressPart(page, name)

      const slot = page.getByRole('button', { name: `Try ${name}` })
      const wait = slot.locator('[data-wait]')

      await wait.waitFor()
      expect(await slot.getAttribute('aria-busy')).toBe('true')

      await leave(page)
      await wait.waitFor({ state: 'detached' })
      release()
      await waitUntilAlive(slot)
      await page.waitForTimeout(TIME_TO_OPEN)

      expect(await page.getByRole('dialog', { name }).count()).toBe(0)
      await page.close()
    },
    30_000,
  )

  test('a press on a part whose script is lost leads to the page of its component', async function leadsToItsPage() {
    const page = await openEmptyPage(laptop)
    const [{ name, files }] = lateParts

    await page.route(files, function answerThatItIsGone(route) {
      return route.fulfill({ status: 404, body: '' })
    })
    await openFrontPage(page)
    await page.waitForTimeout(TIME_TO_OPEN)
    await pressPart(page, name)
    await page.waitForURL('**/components/checkout-screen')
    await page.locator('#docs-scroller #stage-title').waitFor()
    await page.close()
  }, 30_000)

  test('a press on a part whose script was lost asks for it again', async function asksAgain() {
    const page = await openEmptyPage(laptop)
    const [{ name, files }] = lateParts

    await page.route(files, function loseFile(route) {
      return route.abort()
    })
    await openFrontPage(page)
    await page.waitForTimeout(TIME_TO_OPEN)
    await page.unroute(files)
    await pressPart(page, name)
    await waitUntilAlive(page.getByRole('dialog', { name }))
    await page.close()
  }, 30_000)

  test('from another page, the rows arrive with their parts, also after "Try again"', async function arrivesComplete() {
    const page = await openEmptyPage(wideWindow)
    const [{ files }] = lateParts

    await page.goto(`${site.address}/components/button`)
    await page.locator('#page-turn').waitFor({ state: 'attached' })
    await page.waitForTimeout(TIME_TO_OPEN)
    await page.route(files, function loseFile(route) {
      return route.abort()
    })
    await page.evaluate(function pressLink() {
      document.querySelector('a[href="/"]').click()
    })

    const message = page.locator('#page-wait').getByRole('alert')

    await message.waitFor()
    await page.unroute(files)
    await message.getByRole('button', { name: 'Try again' }).click()
    await page.locator('#rows-scene').waitFor()

    expect(await page.evaluate(countEmptyParts)).toBe(0)
    await page.close()
  }, 30_000)
}

describe('the parts of the front page that come after it', describeLateScripts)
