import type { ViewportSize } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

type Side = 'left' | 'top' | 'width' | 'height'

interface Place extends Record<Side, number> {
  name: string
}

interface NamedWindow extends ViewportSize {
  name: string
}

const PLACE_SIDES: Side[] = ['left', 'top', 'width', 'height']

const windows: [NamedWindow, NamedWindow, NamedWindow] = [
  { name: 'a laptop', width: 1280, height: 800 },
  { name: 'a desktop', width: 1440, height: 900 },
  { name: 'a phone', width: 390, height: 844 },
]

// A small component, one with many scenes, three that are taller than the stage,
// a screen on a phone, and a screen with a switch of its own above the phone.
const componentNames = [
  'button',
  'theme-toggle',
  'date-picker',
  'event-calendar',
  'data-table',
  'cart-screen',
  'call-screen',
]

// What would push the rest of the page around.
const WATCHED_PARTS = [
  '#preview',
  '#stage-heading-beside',
  '#stage-dock',
  '#section-bar',
  '#stage-middle',
  '#stage-phones [data-testid=stage-phone]:not([inert]) [data-testid=device]',
  '#examples [data-testid=example-well]',
  '#api-reference',
  '#similar',
]

// Rounded sizes may differ by this much, which nobody sees.
const UNSEEN_PIXELS = 3

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function readGroundColor(element: Element) {
  return getComputedStyle(element).backgroundColor
}

function readPlaces(watchedParts: string[]) {
  return watchedParts.flatMap(function readPart(part) {
    const elements = [...document.querySelectorAll(part)]

    return elements.map(function readPlace(element, position) {
      const { left, top, width, height } = element.getBoundingClientRect()

      return { name: `${part} ${position + 1}`, left, top, width, height }
    })
  })
}

async function openPage(size: ViewportSize, path: string, hasScripts: boolean) {
  const { width, height } = size
  const page = await site.browser.newPage({
    viewport: { width, height },
    reducedMotion: 'reduce',
  })

  if (hasScripts == false) {
    await page.route('**/*.js', function neverArrives(route) {
      return route.abort()
    })
  }

  await page.goto(`${site.address}/components/${path}`)

  return page
}

async function readSettledPlaces(
  size: ViewportSize,
  componentName: string,
  hasScripts: boolean,
) {
  const page = await openPage(size, componentName, hasScripts)

  if (hasScripts) {
    // The line under the first section is drawn once everything is measured.
    await page.locator('#section-marker').waitFor()
  }

  // The stage comes in with a short movement.
  await page.waitForTimeout(1200)

  const places = await page.evaluate(readPlaces, WATCHED_PARTS)

  await page.close()

  return places
}

function writePlace(place: Place | undefined) {
  return JSON.stringify(place, function round(_name: string, side: unknown) {
    if (typeof side == 'number') {
      return Math.round(side)
    }

    return side
  })
}

function listMovedParts(placesBefore: Place[], placesAfter: Place[]) {
  const movedParts = placesAfter.filter(function hasMoved(placeAfter) {
    const placeBefore = placesBefore.find(function isSamePart({ name }) {
      return name == placeAfter.name
    })

    if (placeBefore == null) {
      return true
    }

    return PLACE_SIDES.some(function isElsewhere(side) {
      return Math.abs(placeAfter[side] - placeBefore[side]) > UNSEEN_PIXELS
    })
  })

  return movedParts.map(function describeMove(placeAfter) {
    const placeBefore = placesBefore.find(function isSamePart({ name }) {
      return name == placeAfter.name
    })

    return `${writePlace(placeBefore)} became ${writePlace(placeAfter)}`
  })
}

function describeFirstMoment() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('a component on its stage has its colors before the page wakes up', async function hasColorsEarly() {
    const page = await openPage(windows[0], 'button', false)
    const stage = page.locator('#stage-object')
    // The phones show a picture until the component in them can be pressed.
    const redButton = stage
      .getByRole('button', { name: 'Delete album', includeHidden: true })
      .first()
    // The button gives its plate to its movement, so the color lies one step in.
    const redPlate = redButton.locator('> *').first()

    expect(await redPlate.evaluate(readGroundColor)).toBe('rgb(220, 38, 38)')
  }, 30000)

  test('before the page wakes up, the phones make room when the words beside them take one more line', async function makesRoomForWords() {
    const page = await openPage(windows[1], 'button', false)
    const words = page.locator('#stage-heading-beside #stage-description')
    const phone = page.locator('#stage-phones [data-testid=device]').first()

    const phoneBefore = await phone.boundingBox()

    // Letters that load late can break a line elsewhere.
    await words.evaluate(function addLine(element) {
      element.style.paddingBottom = '23px'
    })

    if (phoneBefore == null) {
      throw new Error('No phone can be seen on the stage')
    }

    await expect
      .poll(async function readPhoneTop() {
        const phoneAfter = await phone.boundingBox()

        if (phoneAfter == null) {
          throw new Error('The phone is gone from the stage')
        }

        return phoneAfter.y
      })
      .toBeGreaterThan(phoneBefore.y + 20)

    await page.close()
  })

  describe.each(windows)(
    'in the window of $name',
    function describeWindow(size) {
      test.each(componentNames)(
        'nothing on the page of %s moves when it wakes up',
        async function staysInPlace(componentName) {
          const [before, after] = await Promise.all([
            readSettledPlaces(size, componentName, false),
            readSettledPlaces(size, componentName, true),
          ])

          expect(after.length).toBeGreaterThan(5)
          expect(listMovedParts(before, after)).toEqual([])
        },
        30000,
      )
    },
  )
}

describe('the first moment of a built page', describeFirstMoment)
