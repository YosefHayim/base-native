import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

const laptop = { width: 1440, height: 900 }
const tablet = { width: 800, height: 900 }
const phone = { width: 390, height: 844 }
const phoneOnItsSide = { width: 844, height: 390 }

// In pixels. A row comes to rest softly while a part goes to the middle.
const LAST_STEP_TO_REST = 5

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openFrontPage(viewport) {
  const page = await site.browser.newPage({ viewport })

  await page.goto(site.address)
  await page.locator('#forward').waitFor({ state: 'attached' })

  return page
}

async function bringForward(page, partName) {
  await page.getByRole('button', { name: `Try ${partName}` }).focus()
  await page.keyboard.press('Enter')

  // The rows behind can't be used once the part has arrived.
  await page
    .locator('#root > [inert]:not(#forward)')
    .first()
    .waitFor({ state: 'attached' })

  return page.getByRole('dialog', { name: partName })
}

async function readRowPlace(page) {
  const row = page.locator('[data-room=night] [data-track]')

  return row.evaluate(function readPlace(track) {
    return new DOMMatrix(track.style.transform).m41
  })
}

async function readSlider(slider) {
  return Number(await slider.getAttribute('aria-valuenow'))
}

// The sides of the part in the middle that stand outside the window.
function listHiddenSides() {
  const part = document.querySelector('#forward-middle [data-body]')

  if (part?.checkVisibility() != true) {
    return ['all']
  }

  const { left, right, top, bottom } = part.getBoundingClientRect()
  const hiddenSides = []

  if (left < 0) {
    hiddenSides.push('left')
  }

  if (right > window.innerWidth) {
    hiddenSides.push('right')
  }

  if (top < 0) {
    hiddenSides.push('top')
  }

  if (bottom > window.innerHeight) {
    hiddenSides.push('bottom')
  }

  return hiddenSides
}

async function waitForWholePart(page) {
  await expect
    .poll(function readHiddenSides() {
      return page.evaluate(listHiddenSides)
    })
    .toEqual([])
}

describe('a part in the middle of the front page', function describeForwardPart() {
  beforeAll(openSite, 60_000)
  afterAll(closeSite)

  test('a slider in the middle moves with the arrows, and the row behind it stands still', async function keepsItsKeys() {
    const page = await openFrontPage(laptop)
    const stage = await bringForward(page, 'Slider')
    const slider = stage.getByRole('slider').first()

    await slider.focus()

    const rowPlace = await readRowPlace(page)
    const valueBefore = await readSlider(slider)

    for (let press = 0; press < 8; press += 1) {
      await page.keyboard.press('ArrowRight')
    }

    await expect
      .poll(function readMovedSlider() {
        return readSlider(slider)
      })
      .toBeGreaterThan(valueBefore)
    expect(Math.abs((await readRowPlace(page)) - rowPlace)).toBeLessThan(
      LAST_STEP_TO_REST,
    )
    expect(await page.evaluate(listHiddenSides)).toEqual([])
    await page.close()
  }, 30_000)

  test('a long drag of a slider in the middle leaves it there, and the row behind it stands still', async function keepsItsDrags() {
    const page = await openFrontPage(laptop)
    const stage = await bringForward(page, 'Slider')
    const slider = stage.getByRole('slider').first()

    await waitForWholePart(page)

    const { x, y, width, height } = await slider.boundingBox()
    const middle = { x: x + width / 2, y: y + height / 2 }
    const rowPlace = await readRowPlace(page)
    const valueBefore = await readSlider(slider)

    await page.mouse.move(middle.x, middle.y)
    await page.mouse.down()
    await page.mouse.move(middle.x + 400, middle.y, { steps: 20 })
    await page.mouse.move(middle.x - 400, middle.y, { steps: 20 })
    await page.mouse.up()

    await expect
      .poll(function readDraggedSlider() {
        return readSlider(slider)
      })
      .not.toBe(valueBefore)
    expect(Math.abs((await readRowPlace(page)) - rowPlace)).toBeLessThan(
      LAST_STEP_TO_REST,
    )
    expect(await page.evaluate(listHiddenSides)).toEqual([])
    await page.close()
  }, 30_000)

  test('somebody can type words with spaces in the search of a screen, and go to their start', async function keepsTypedWords() {
    const page = await openFrontPage(laptop)
    const stage = await bringForward(page, 'Inbox screen')
    const search = stage.locator('input').first()

    await search.focus()
    await page.keyboard.type('ann lee')
    await page.keyboard.press('Home')
    await page.keyboard.type('jo ')

    await expect
      .poll(function readTypedWords() {
        return search.inputValue()
      })
      .toBe('jo ann lee')
    expect(await page.evaluate(listHiddenSides)).toEqual([])
    await page.close()
  }, 30_000)

  test.each([
    { before: laptop, after: tablet },
    { before: phone, after: phoneOnItsSide },
  ])(
    'a part in the middle stays there as a whole when the window goes from $before.width to $after.width',
    async function fitsTheNewWindow({ before, after }) {
      const page = await openFrontPage(before)

      await bringForward(page, 'Call screen')
      await page.setViewportSize(after)

      await waitForWholePart(page)

      // A row that wants to rest a part does it a moment later.
      await page.waitForTimeout(500)
      expect(await page.evaluate(listHiddenSides)).toEqual([])
      await page.close()
    },
    30_000,
  )

  test('a part that is pressed while its row still flies stays in the middle', async function staysAfterAThrow() {
    const page = await openFrontPage(laptop)
    const row = page.locator('[data-room=day]')
    const { x, y } = await row.boundingBox()

    await page.mouse.move(x + 1300, y + 200)
    await page.mouse.down()
    await page.mouse.move(x + 500, y + 200, { steps: 6 })
    await page.mouse.up()

    // The part that is about to leave the window on the left.
    await page.evaluate(function pressLeavingPart() {
      const slots = [
        ...document.querySelectorAll('[data-room=day] [data-slot]'),
      ]
      const seenSlots = slots.filter(function isSeen(slot) {
        return slot.getBoundingClientRect().right > 40
      })

      seenSlots.sort(function byPlace(oneSlot, otherSlot) {
        return (
          oneSlot.getBoundingClientRect().left -
          otherSlot.getBoundingClientRect().left
        )
      })

      const [leavingSlot] = seenSlots

      leavingSlot.dispatchEvent(
        new PointerEvent('pointerdown', { bubbles: true }),
      )
      leavingSlot.dispatchEvent(
        new PointerEvent('pointerup', { bubbles: true }),
      )
      leavingSlot.click()
    })

    await page.waitForTimeout(1500)
    expect(await page.evaluate(listHiddenSides)).toEqual([])
    await page.close()
  }, 30_000)
})
