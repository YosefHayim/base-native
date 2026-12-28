import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

// Of the 28 parts, only those that stand beside each other in this window live.
const laptop = { width: 1440, height: 900, mostLiveParts: 17 }
const phone = { width: 390, height: 844, mostLiveParts: 11 }

// Letters are a little wider or narrower at some sizes.
const ROUNDING = 5

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openFrontPage({ width, height }) {
  const page = await site.browser.newPage({ viewport: { width, height } })

  await page.addInitScript(function noteShifts() {
    window.shiftedBy = 0

    new PerformanceObserver(function addShifts(shifts) {
      for (const shift of shifts.getEntries()) {
        window.shiftedBy += shift.value
      }
    }).observe({ type: 'layout-shift', buffered: true })
  })

  await page.goto(site.address)
  await page.locator('#forward').waitFor({ state: 'attached' })

  return page
}

// The row as a visitor sees it: the parts in the window, and the live ones.
function readParts() {
  const slots = [...document.querySelectorAll('[data-slot]')]

  return slots.map(function readPart(slot) {
    const place = slot.getBoundingClientRect()
    const part = slot.querySelector('[data-body]')

    return {
      name: slot.getAttribute('aria-label'),
      isSeen: place.right > 0 && place.left < window.innerWidth,
      isLive: part?.checkVisibility() == true,
      placeHeight: place.height,
      partHeight: part?.getBoundingClientRect().height ?? 0,
    }
  })
}

async function pushRow(page, side, pixels) {
  await page.locator(`[data-room=${side}]`).dispatchEvent('wheel', {
    deltaX: pixels,
    deltaY: 0,
    bubbles: true,
    cancelable: true,
  })
}

function keepSeenButNotLive(parts) {
  return parts.filter(function isEmptyPlace({ isSeen, isLive }) {
    return isSeen && isLive == false
  })
}

function keepOutOfPlace(parts) {
  return parts.filter(function isOutOfPlace(part) {
    const difference = Math.abs(part.placeHeight - part.partHeight)

    return part.isLive && difference > ROUNDING
  })
}

describe('the front page', function describeFrontPage() {
  beforeAll(openSite, 60_000)
  afterAll(closeSite)

  test('the rows can be seen before any code has loaded', async function isBuiltAhead() {
    const page = await site.browser.newPage({
      viewport: laptop,
      javaScriptEnabled: false,
    })

    await page.goto(site.address)

    const parts = await page.locator('[data-body]').count()

    expect(parts).toBeGreaterThan(6)
    await page.close()
  })

  test.each([laptop, phone])(
    'a whole round of both rows never shows an empty place, never too many live parts, and moves nothing at $width',
    async function goesRound(size) {
      const page = await openFrontPage(size)

      for (let step = 0; step < 24; step += 1) {
        await pushRow(page, 'day', 190)
        await pushRow(page, 'night', -190)

        await expect
          .poll(async function listEmptyPlaces() {
            return keepSeenButNotLive(await page.evaluate(readParts))
          })
          .toEqual([])

        const parts = await page.evaluate(readParts)
        const liveParts = parts.filter(function isLivePart({ isLive }) {
          return isLive
        })

        expect(liveParts.length).toBeLessThanOrEqual(size.mostLiveParts)

        // A new part takes its size outside the window.
        await expect
          .poll(async function listPartsOutOfPlace() {
            return keepOutOfPlace(await page.evaluate(readParts))
          })
          .toEqual([])
      }

      const shiftedBy = await page.evaluate(function readShift() {
        return window.shiftedBy
      })

      expect(shiftedBy).toBeLessThan(0.01)
      await page.close()
    },
    60_000,
  )

  test('a pressed part works, and keeps what somebody did when it has been away', async function keepsItsState() {
    const page = await openFrontPage(laptop)
    const slot = page.getByRole('button', { name: 'Try Switch' })
    const stage = page.getByRole('dialog', { name: 'Switch' })

    await slot.focus()
    await page.keyboard.press('Enter')
    await stage.getByRole('switch').click()
    await expect
      .poll(function readSwitch() {
        return stage.getByRole('switch').getAttribute('aria-checked')
      })
      .toBe('false')

    await page.keyboard.press('Escape')
    await expect
      .poll(function isBack() {
        return slot.locator('[role=switch]').count()
      })
      .toBe(1)

    // Out of the window it rests, and then it comes back.
    await pushRow(page, 'day', 1500)
    await expect
      .poll(function isResting() {
        return slot.locator('[data-body]').isHidden()
      })
      .toBe(true)
    await pushRow(page, 'day', -1500)
    await expect
      .poll(function isAwake() {
        return slot.locator('[data-body]').isVisible()
      })
      .toBe(true)

    expect(
      await slot.locator('[role=switch]').getAttribute('aria-checked'),
    ).toBe('false')
    await page.close()
  }, 30_000)

  test('while a part is in the middle, the keyboard stays with it and then returns to its place', async function keepsTheKeyboard() {
    const page = await openFrontPage(laptop)
    const slot = page.getByRole('button', { name: 'Try Chart' })

    await slot.focus()
    await page.keyboard.press('Enter')
    await page
      .locator('#root > [inert]:not(#forward)')
      .first()
      .waitFor({ state: 'attached' })

    for (let press = 0; press < 12; press += 1) {
      await page.keyboard.press('Tab')

      const isOnWebsite = await page.evaluate(function isBehindTheStage() {
        const stage = document.getElementById('forward')

        return (
          document.activeElement != document.body &&
          stage.contains(document.activeElement) == false
        )
      })

      expect(isOnWebsite).toBe(false)
    }

    await page.keyboard.press('Escape')
    await expect
      .poll(function readFocus() {
        return page.evaluate(function nameFocused() {
          return document.activeElement?.getAttribute('aria-label')
        })
      })
      .toBe('Try Chart')
    await page.close()
  }, 30_000)

  test('the phones further down are there when somebody scrolls to them', async function drawsInTime() {
    const page = await openFrontPage(laptop)

    for (const placeId of [
      'front-stage',
      'rows-states',
      'rows-booking-phones',
    ]) {
      const place = page.locator(`#${placeId}`)

      await place.scrollIntoViewIfNeeded()
      await expect
        .poll(function countButtons() {
          return place.locator('[role=button], button').count()
        })
        .toBeGreaterThan(0)
    }

    await page.close()
  }, 30_000)

  test('the next part works even if the row had it at rest', async function wakesTheNextPart() {
    const page = await openFrontPage(laptop)

    await page.getByRole('button', { name: 'Try Dial' }).focus()
    await page.keyboard.press('Enter')
    await page.getByRole('button', { name: 'Previous part' }).click()

    const stage = page.getByRole('dialog', { name: 'Dashboard screen' })

    await expect
      .poll(function countParts() {
        return stage.locator('#forward-middle [data-body]').count()
      })
      .toBe(1)
    await page.close()
  }, 30_000)
})
