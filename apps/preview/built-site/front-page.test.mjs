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
    window.shiftedParts = []

    new PerformanceObserver(function addShifts(shifts) {
      for (const shift of shifts.getEntries()) {
        window.shiftedBy += shift.value

        for (const { node, previousRect, currentRect } of shift.sources) {
          window.shiftedParts.push({
            size: shift.value,
            part: (node?.outerHTML ?? 'gone').slice(0, 160),
            from: previousRect.toJSON(),
            to: currentRect.toJSON(),
          })
        }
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

// Whether each row goes from one side of the window to the other with no hole
// that is wider than the room between two parts.
function listFilledRows() {
  const WIDEST_GAP = 90
  const rooms = [...document.querySelectorAll('[data-room]')]

  return rooms.map(function isFilled(room) {
    const slots = [...room.querySelectorAll('[data-slot]')]
    const seenPlaces = slots
      .map(function readPlace(slot) {
        return slot.getBoundingClientRect()
      })
      .filter(function isSeen({ left, right }) {
        return right > 0 && left < window.innerWidth
      })
      .toSorted(function byPlace(one, other) {
        return one.left - other.left
      })

    let filledTo = 0

    for (const { left, right } of seenPlaces) {
      if (left - filledTo > WIDEST_GAP) {
        return false
      }

      filledTo = Math.max(filledTo, right)
    }

    return window.innerWidth - filledTo <= WIDEST_GAP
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

  test('the newsletter shows an example and sends one email address', async function joinsTheNewsletter() {
    const page = await openFrontPage(laptop)
    const news = page.locator('#rows-news')

    // Whoever leaves an address can read first what happens with it.
    const privacyLink = news.getByRole('link', { name: 'Privacy' })

    expect(await privacyLink.getAttribute('href')).toContain('/privacy')

    const sentForms = []

    // Our own server is never asked by a test.
    await page.route(
      'https://api.touchmade.dev/**',
      async function answer(route) {
        sentForms.push(route.request().postDataJSON())
        await route.fulfill({
          status: 202,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Headers': '*',
          },
        })
      },
    )

    await news.scrollIntoViewIfNeeded()
    await news.getByRole('button', { name: 'Open an example' }).click()
    expect(
      await news.locator('a[href^="/components"]').count(),
    ).toBeGreaterThan(0)

    await news.locator('input[type=email]').fill('ada@example.com')
    await news.getByRole('button', { name: 'Join the newsletter' }).click()
    await news.getByText('Check your inbox').waitFor()

    const [joinForm] = sentForms.filter(function isForm(form) {
      return form != null
    })

    expect(joinForm).toEqual({
      email: 'ada@example.com',
      appName: 'newsletter',
      robotTrap: '',
    })
    await page.close()
  }, 30_000)

  test('an address that is not complete never leaves the newsletter form', async function keepsWrongAddress() {
    const page = await openFrontPage(laptop)
    const news = page.locator('#rows-news')
    const sentForms = []

    await page.route('https://api.touchmade.dev/**', function noteForm(route) {
      if (route.request().method() == 'POST') {
        sentForms.push(route.request().postDataJSON())
      }

      return route.abort()
    })

    await news.locator('input[type=email]').fill('ada@')
    await news.getByRole('button', { name: 'Join the newsletter' }).click()
    await news.getByText('That address isn’t complete').waitFor()

    expect(sentForms).toEqual([])
    await page.close()
  }, 30_000)

  test('whoever left a list gets back to the newsletter form with one press', async function leadsToTheForm() {
    const page = await site.browser.newPage({ viewport: laptop })

    await page.route('https://api.touchmade.dev/**', function answer(route) {
      return route.fulfill({
        status: 204,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Headers': '*',
        },
      })
    })
    await page.goto(`${site.address}/waiting-list?code=example`)
    await page.getByRole('button', { name: 'Take me off the list' }).click()
    await page.getByRole('button', { name: 'Go to the newsletter' }).click()

    const field = page.locator('#rows-news input[type=email]')

    await expect
      .poll(async function readPlace() {
        const place = await field.boundingBox()

        return place != null && place.y > 0 && place.y < laptop.height
      })
      .toBe(true)
    await page.close()
  }, 30_000)

  test('the first faces stand still while the page still brings the others', async function keepsFacesInPlace() {
    const page = await site.browser.newPage({ viewport: laptop })

    await page.goto(site.address)

    const { whole, unfinished } = await page.evaluate(function readFirstFace() {
      const faces = document.querySelectorAll(
        '[aria-label="Try Avatar"] [role=img]',
      )
      const [firstFace] = faces
      const whole = firstFace.getBoundingClientRect().left
      const rowPlace = firstFace.closest('[data-slot]')
      const rowLeft = rowPlace.getBoundingClientRect().left

      // As in a page of which only the first part has arrived.
      faces[4].closest('[data-body] > div > div').remove()
      faces[5].closest('[data-body] > div > div').remove()

      return {
        whole: whole - rowLeft,
        unfinished:
          firstFace.getBoundingClientRect().left -
          rowPlace.getBoundingClientRect().left,
      }
    })

    expect(unfinished).toBeCloseTo(whole, 0)
    await page.close()
  })

  test('the seat map has its final height from the first moment', async function keepsItsHeight() {
    const page = await openFrontPage(laptop)

    await page.evaluate(function noteHeights() {
      const slot = document.querySelector('[aria-label="Try Seat map"]')

      window.seatMapHeights = []

      const heightWatcher = new ResizeObserver(function noteHeight(sizes) {
        for (const { contentRect, target } of sizes) {
          // The picture has no height once the part itself took its place.
          if (target.isConnected) {
            window.seatMapHeights.push(Math.round(contentRect.height))
          }
        }
      })

      new MutationObserver(function watchPart() {
        const part = slot.querySelector('[data-body]')

        if (part != null) {
          heightWatcher.observe(part)
        }
      }).observe(slot, { childList: true, subtree: true })
    })

    await page.getByRole('button', { name: 'Try Seat map' }).focus()
    await page
      .locator('[aria-label="Try Seat map"] [data-body] [aria-pressed]')
      .first()
      .waitFor({ state: 'attached' })
    await page.waitForTimeout(500)

    const heights = await page.evaluate(function readHeights() {
      return [...new Set(window.seatMapHeights)]
    })

    expect(heights).toHaveLength(1)
    await page.close()
  }, 30_000)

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

      const { shiftedBy, shiftedParts } = await page.evaluate(
        function readShift() {
          return {
            shiftedBy: window.shiftedBy,
            shiftedParts: JSON.stringify(window.shiftedParts),
          }
        },
      )

      expect(shiftedBy, shiftedParts).toBeLessThan(0.01)
      await page.close()
    },
    60_000,
  )

  test.each([
    { width: 3440, height: 960 },
    { width: 3840, height: 2000 },
    { width: 5120, height: 1400 },
  ])(
    'both rows fill a window that is $width wide, wherever they are pushed',
    async function fillsWideWindows(size) {
      const page = await openFrontPage(size)

      for (let step = 0; step < 6; step += 1) {
        await pushRow(page, 'day', 700)
        await pushRow(page, 'night', -700)

        await expect
          .poll(function areBothFilled() {
            return page.evaluate(listFilledRows)
          })
          .toEqual([true, true])

        await expect
          .poll(async function listEmptyPlaces() {
            return keepSeenButNotLive(await page.evaluate(readParts))
          })
          .toEqual([])
      }

      // A part that is shown twice has its name and its place for the keyboard
      // only once.
      const dials = page.getByRole('button', { name: 'Try Dial' })

      expect(await dials.count()).toBe(1)
      await page.close()
    },
    60_000,
  )

  test('nothing in the page has the same id as something else', async function namesEachPartOnce() {
    const page = await openFrontPage(laptop)

    const repeatedIds = await page.evaluate(function listRepeatedIds() {
      const ids = [...document.querySelectorAll('[id]')].map(
        function readId(part) {
          return part.id
        },
      )

      return ids.filter(function isRepeated(id, place) {
        return ids.indexOf(id) != place
      })
    })

    expect(repeatedIds).toEqual([])
    await page.close()
  })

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

    for (const placeId of ['front-stage', 'rows-states']) {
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
