import { spyOn } from './spy.mjs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { PROJECT_KEY } from '../src/statistics/settings.ts'
import { openBuiltSite } from './open-built-site.mjs'

const laptop = { width: 1440, height: 900 }
const tablet = { width: 800, height: 900 }
const phone = { width: 390, height: 844 }
const phoneOnItsSide = { width: 844, height: 390 }

// In pixels. A row comes to rest softly while a part goes to the middle.
const LAST_STEP_TO_REST = 5

// A row that is pointed at rolls on for half a second.
const ROLLED_TO_REST = 30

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

// The built page counts nobody on this computer, so it gets a key of its own.
async function openAskingFrontPage({ viewport, theme }) {
  const page = await site.browser.newPage({ viewport })

  await spyOn(page, 'front')
  await page.addInitScript(function rememberTheme(themeMode) {
    localStorage.setItem('touchmade-theme', themeMode)
  }, theme)

  await page.route('**/*', async function answer(route) {
    const request = route.request()

    if (request.url().startsWith(site.address) == false) {
      await route.fulfill({ json: {} })
      return
    }

    if (request.resourceType() != 'document') {
      await route.continue()
      return
    }

    const response = await route.fetch()
    const builtPage = await response.text()

    await route.fulfill({
      response,
      body: builtPage.replace(PROJECT_KEY, 'phc_made_up_for_this_test'),
    })
  })
  await page.goto(site.address)
  await page.locator('.consent-card').waitFor()

  return page
}

function readOpenStages(page) {
  return page.locator('#forward[data-open=true]').count()
}

async function readRowPlace(page) {
  const row = page.locator('[data-room=night] [data-track]')

  return row.evaluate(function readPlace(track) {
    return new DOMMatrix(track.style.transform).m41
  })
}

// A row rolls to its rest frame by frame, so a slow computer needs longer.
async function waitForRestingRow(page) {
  const row = page.locator('[data-room=night] [data-track]')

  await row.evaluate(async function restForTenFrames(track) {
    let framesAtRest = 0
    let lastPlace = track.style.transform

    while (framesAtRest < 10) {
      await new Promise(function afterThisFrame(finish) {
        requestAnimationFrame(finish)
      })

      framesAtRest += 1

      if (track.style.transform != lastPlace) {
        framesAtRest = 0
        lastPlace = track.style.transform
      }
    }
  })

  return readRowPlace(page)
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

    const rowPlace = await waitForRestingRow(page)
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
    const rowPlace = await waitForRestingRow(page)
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

  test('the hand closes while a slider is pulled, and only with the left button', async function closesTheHand() {
    const page = await openFrontPage(laptop)
    const stage = await bringForward(page, 'Slider')
    const slider = stage.getByRole('slider').first()

    await waitForWholePart(page)

    const { x, y, width, height } = await slider.boundingBox()

    function isHandClosed() {
      return page.evaluate(function readHand() {
        return document.documentElement.hasAttribute('data-pulling')
      })
    }

    await page.mouse.move(x + width / 2, y + height / 2)
    await page.mouse.down({ button: 'right' })
    expect(await isHandClosed()).toBe(false)
    await page.mouse.up({ button: 'right' })

    await page.mouse.down()
    expect(await isHandClosed()).toBe(true)
    await page.mouse.up()
    expect(await isHandClosed()).toBe(false)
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

  test('a row follows the mouse only while its button is pressed', async function letsGoOutside() {
    const page = await openFrontPage(laptop)
    const row = page.locator('[data-room=night]')

    await row.scrollIntoViewIfNeeded()

    const { x, y, height } = await row.boundingBox()
    const middle = { x: x + 700, y: y + height / 2 }

    await page.mouse.move(middle.x, middle.y)
    await page.mouse.down()
    await page.mouse.move(middle.x, y - 40, { steps: 8 })
    await page.mouse.up()
    await page.mouse.move(middle.x, middle.y, { steps: 8 })

    const rowPlace = await waitForRestingRow(page)

    await page.mouse.move(middle.x + 300, middle.y, { steps: 10 })

    expect(Math.abs((await readRowPlace(page)) - rowPlace)).toBeLessThan(
      ROLLED_TO_REST,
    )
    await page.close()
  }, 30_000)

  test('a press opens the part it began on, also when its row has moved until the end of the press', async function opensWhatWasPressed() {
    const page = await openFrontPage(laptop)
    const slot = page.getByRole('button', { name: 'Try Checkout screen' })
    const { x, y, width, height } = await slot.boundingBox()

    await page.mouse.move(x + width / 2, y + height / 2)
    await page.mouse.down()
    await page.locator('[data-room=day]').dispatchEvent('wheel', {
      deltaX: -250,
      deltaY: 0,
      bubbles: true,
      cancelable: true,
    })
    await page.mouse.up()

    await page
      .getByRole('dialog', { name: 'Checkout screen' })
      .waitFor({ state: 'visible' })
    await page.close()
  }, 30_000)

  test('a press that slides to another part opens nothing', async function cancelsPress() {
    const page = await openFrontPage(laptop)
    const upperPart = page.getByRole('button', { name: 'Try Rating' })
    const lowerPart = page.getByRole('button', { name: 'Try Switch' })
    const lowerPlace = await lowerPart.boundingBox()
    const { x, y, width, height } = await upperPart.boundingBox()
    const middle = x + width / 2

    await page.mouse.move(middle, y + height / 2)
    await page.mouse.down()
    await page.mouse.move(middle, lowerPlace.y + lowerPlace.height / 2, {
      steps: 8,
    })
    await page.mouse.up()

    // A part would have arrived by now.
    await page.waitForTimeout(700)
    expect(await readOpenStages(page)).toBe(0)

    // The same way inside one part is a press.
    await page.mouse.move(middle, y + height / 2)
    await page.mouse.down()
    await page.mouse.move(middle, y + height / 2 + 15, { steps: 8 })
    await page.mouse.up()
    await expect
      .poll(function readStages() {
        return readOpenStages(page)
      })
      .toBe(1)
    await page.close()
  }, 30_000)

  test('Escape puts a part back while a translator has a box in the page', async function ignoresAddOns() {
    const page = await openFrontPage(laptop)

    await page.evaluate(function addForeignBox() {
      const box = document.createElement('div')

      box.innerHTML = '<div role="dialog" aria-modal="true">Übersetzen</div>'
      document.body.append(box)
    })
    await bringForward(page, 'Slider')

    await page.evaluate(function addLateBox() {
      const box = document.createElement('div')

      box.innerHTML = '<p>Übersetzung</p>'
      document.body.append(box)
    })
    await page.keyboard.press('Escape')
    await expect
      .poll(function readStages() {
        return readOpenStages(page)
      })
      .toBe(0)
    await page.close()
  }, 30_000)

  test.each([
    { viewport: laptop, theme: 'light' },
    { viewport: laptop, theme: 'dark' },
    { viewport: phone, theme: 'light' },
    { viewport: phone, theme: 'dark' },
  ])(
    'the question about counting visits can be answered beside a part at $viewport.width in $theme',
    async function keepsQuestion({ viewport, theme }) {
      const page = await openAskingFrontPage({ viewport, theme })
      const say = (text) => process._rawDebug(`NOTE front ${Date.now() % 100000} ${text}`)
      say('opened')
      const question = page.locator('.consent-card')
      const pageTheme = await page.locator('html').getAttribute('data-theme')

      say('step 1')
      expect(pageTheme).toBe(theme)

      say('step 2')
      const look = () => page.evaluate(() => {
        const button = document.querySelector('[aria-label="Try Order tracking screen"]')
        return JSON.stringify({ focused: document.activeElement?.ariaLabel ?? document.activeElement?.tagName, buttons: document.querySelectorAll('[aria-label="Try Order tracking screen"]').length,
          awake: Object.keys(button).some((key) => key.startsWith('__react')), holdsFocus: document.hasFocus(),
          stage: document.querySelector('#forward')?.dataset.open, question: document.querySelector('.consent-card')?.getBoundingClientRect().y,
          rows: document.querySelector('#rows-scene')?.closest('[inert]')?.className, now: performance.now() })
      })
      say(await look())
      for (const wait of [100, 1000, 3000, 6000]) {
        setTimeout(async () => say(`later ${await look()}`), wait)
      }
      await page
        .getByRole('button', { name: 'Try Order tracking screen' })
        .focus()
      say('has focus')
      await page.keyboard.press('Enter')
<<<<<<< HEAD
      say('pressed')
=======
      await page
        .getByRole('dialog', { name: 'Order tracking screen' })
        .waitFor()
>>>>>>> 725-ready-on-a-slow-phone
      await page.locator('#root [inert] #rows-scene').waitFor()
      say('locked')
      await waitForWholePart(page)

      say('step 3')
      const place = await question.boundingBox()

      say('step 4')
      for (const covered of [
        '#forward-middle [data-body]',
        '#forward-words [role=button]',
        '#forward-words a',
        '#forward-previous',
        '#forward-next',
      ]) {
        const { y, height } = await page.locator(covered).last().boundingBox()

      say('step 5')
        expect(y + height, covered).toBeLessThanOrEqual(place.y)
      }

      say('step 6')
      const partBefore = await page
        .locator('#forward-middle [data-body]')
        .boundingBox()

      say('step 7')
      await question.getByRole('button').last().click()
      await question.waitFor({ state: 'detached' })

      say('step 8')
      // The part takes the room that the question has left.
      await expect
        .poll(async function readPartHeight() {
          const part = page.locator('#forward-middle [data-body]')
          const { height } = await part.boundingBox()

      say('step 9')
          return height
        })
        .toBeGreaterThan(partBefore.height)
      await page.keyboard.press('Escape')
      await expect
        .poll(function readStages() {
          return readOpenStages(page)
        })
        .toBe(0)
      await page.close()
    },
    30_000,
  )

  test('the cross can be pressed while the light button behind it still plays', async function keepsTheCrossOnTop() {
    const page = await openFrontPage(laptop)
    const stage = await bringForward(page, 'Switch')
    const cross = stage.getByRole('button', { name: 'Put it back' })
    const { x, y, width, height } = await cross.boundingBox()
    const middleOfCross = { x: x + width / 2, y: y + height / 2 }

    // The mouse rests over the light button once the cross has gone.
    await page.mouse.move(middleOfCross.x, middleOfCross.y)
    await page.keyboard.press('Escape')
    await page.mouse.move(middleOfCross.x + 1, middleOfCross.y + 18)
    await page.locator('#theme-scene').waitFor({ state: 'attached' })

    await page.getByRole('button', { name: 'Try Switch' }).focus()
    await page.keyboard.press('Enter')

    const isCovered = await page.evaluate(function isSceneOverStage() {
      const scene = document.getElementById('theme-scene')
      const stageOfPart = document.getElementById('forward')

      function readPlace(layer) {
        return Number(getComputedStyle(layer).zIndex)
      }

      return readPlace(scene) > readPlace(stageOfPart)
    })

    expect(isCovered).toBe(false)
    await page.close()
  }, 30_000)

  test('a menu of a part in the middle has the light of the part, with its own row and a light page', async function keepsItsLight() {
    const page = await openFrontPage(laptop)
    const stage = await bringForward(page, 'Kanban board')

    await waitForWholePart(page)
    await stage.getByRole('button', { name: 'Move Print the menu' }).focus()
    await page.keyboard.press('Enter')

    const menuRow = page.getByText('Move down', { exact: true })

    await menuRow.waitFor()

    const grounds = await menuRow.evaluate(function readGrounds(item) {
      const stageOfPart = document.getElementById('forward')

      function readGround(place) {
        return getComputedStyle(place).getPropertyValue('--tm-background')
      }

      return { menu: readGround(item), part: readGround(stageOfPart) }
    })

    expect(grounds.menu).toBe(grounds.part)

    // Only a row or a button of the menu shows the focus, never the whole sheet.
    const hasLineAroundWindow = await page.evaluate(function isOutlined() {
      const { activeElement } = document
      const { outlineStyle } = getComputedStyle(activeElement)

      return (
        activeElement.offsetWidth == window.innerWidth && outlineStyle != 'none'
      )
    })

    expect(hasLineAroundWindow).toBe(false)

    // Escape closes the menu first and leaves the part where it is.
    await page.keyboard.press('Escape')
    await menuRow.waitFor({ state: 'detached' })
    await waitForWholePart(page)
    await page.close()
  }, 30_000)

  test('the longest command fits a narrow phone', async function fitsThePhone() {
    for (const width of [390, 320]) {
      const page = await openFrontPage({ width, height: 844 })
      const stage = await bringForward(page, 'Order tracking screen')
      const command = stage.getByRole('button', {
        name: 'npx touchmade add order-tracking-screen',
      })
      const place = await command.boundingBox()

      expect(place.x).toBeGreaterThanOrEqual(0)
      expect(place.x + place.width).toBeLessThanOrEqual(width)
      await page.close()
    }
  }, 30_000)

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
