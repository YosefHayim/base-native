import type { Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

declare global {
  interface Window {
    phonePlaces: number[]
  }
}

const PHONE = '[role=region][aria-label="Your app on a phone"]'
const LONGER_THAN_A_SHAKE = 700
const LATE_TAB_SCRIPT = '**/part-tray-*.js'

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openDesignPage(
  choices: string,
  reducedMotion: 'reduce' | 'no-preference' = 'no-preference',
) {
  const page = await site.browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion,
  })

  await page.goto(`${site.address}/design${choices}`)
  await page.locator(PHONE).getByRole('switch').first().waitFor()

  return page
}

function readChoice(page: Page, setting: string) {
  return page
    .getByRole('radiogroup', { name: setting, exact: true })
    .getByRole('radio', { checked: true })
    .getAttribute('aria-label')
}

// Every place the phone stands at, picture by picture, from now on.
function followPhone(page: Page) {
  return page.evaluate(function followPlaces(phoneSelector) {
    const phone = document.querySelector(phoneSelector)

    window.phonePlaces = []

    function notePlace() {
      if (phone != null) {
        window.phonePlaces.push(phone.getBoundingClientRect().left)
      }

      requestAnimationFrame(notePlace)
    }

    notePlace()
  }, PHONE)
}

async function countPlacesWhilePressing(page: Page) {
  await followPhone(page)
  await page.locator(PHONE).getByRole('switch').first().click()
  await page.waitForTimeout(LONGER_THAN_A_SHAKE)

  const places = await page.evaluate(function readPlaces() {
    return window.phonePlaces
  })

  return new Set(places).size
}

describe('the Design page', function describeDesignPage() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('a link with every setting opens with the same choices', async function opensEveryChoice() {
    const page = await openDesignPage(
      '?brand=9f1239&corners=round&density=compact&mode=dark&font=Georgia&shadows=deep&people=ink&entrance=pop&numbers=roll&selection=classic&speed=calm&language=german&vibration=on',
    )

    expect(await page.getByPlaceholder('#2563eb').inputValue()).toBe('#9f1239')
    expect(await readChoice(page, 'Corners')).toBe('Round')
    expect(await readChoice(page, 'Density')).toBe('Compact')
    expect(await readChoice(page, 'Mode')).toBe('Dark')
    expect(await readChoice(page, 'Font')).toBe('Georgia')
    expect(await readChoice(page, 'Shadows')).toBe('Deep')
    expect(await readChoice(page, 'People')).toBe('Ink')
    expect(await readChoice(page, 'Language')).toBe('Deutsch')

    await page.getByRole('tab', { name: 'Movement' }).click()

    expect(await readChoice(page, 'Entrance')).toBe('Pop')
    expect(await readChoice(page, 'Numbers')).toBe('Roll')
    expect(await readChoice(page, 'Speed')).toBe('Calm')
    expect(await readChoice(page, 'Selection')).toBe('Classic')
    expect(await readChoice(page, 'Vibration')).toBe('On')
    await page.close()
  }, 60000)

  test('a tab says that it loads, and a lost script comes with the next press', async function waitsForTab() {
    const page = await site.browser.newPage({
      viewport: { width: 1440, height: 900 },
    })

    await page.route(LATE_TAB_SCRIPT, function loseScript(route) {
      return route.abort()
    })
    await page.goto(`${site.address}/design`)
    await page.getByRole('tab', { name: 'Screens' }).click()

    const panel = page.getByRole('group', { name: 'Design settings' })

    await panel.getByRole('status', { name: 'Loading' }).waitFor()

    await page.unroute(LATE_TAB_SCRIPT)
    await page.getByRole('tab', { name: 'Screens' }).click()
    await page.getByRole('button', { name: 'Cart', exact: true }).waitFor()
    await page.close()
  }, 60000)

  test('the phone shakes when something on it is felt', async function shakesPhone() {
    const page = await openDesignPage('?vibration=on')

    expect(await countPlacesWhilePressing(page)).toBeGreaterThan(1)
    await page.close()
  }, 60000)

  test('nothing shakes without vibration', async function staysWithoutVibration() {
    const page = await openDesignPage('')

    expect(await countPlacesWhilePressing(page)).toBe(1)
    await page.close()
  }, 60000)

  test('with less motion the phone and the choices stand still', async function standsStill() {
    const page = await openDesignPage('?vibration=on', 'reduce')

    expect(await countPlacesWhilePressing(page)).toBe(1)

    await page.getByRole('tab', { name: 'Movement' }).click()

    const swing = page.getByRole('radio', { name: 'Swing' })
    const pictureAtRest = await swing.innerHTML()

    await swing.hover()
    await page.waitForTimeout(LONGER_THAN_A_SHAKE)
    expect(await swing.innerHTML()).toBe(pictureAtRest)
    await page.close()
  }, 60000)

  test('on a phone the app stays in view down to the shelf', async function staysInView() {
    const page = await site.browser.newPage({
      viewport: { width: 390, height: 844 },
    })

    await page.goto(`${site.address}/design`)

    const showCard = page.getByRole('button', {
      name: 'Show Card on the phone',
    })

    await showCard.waitFor()
    await showCard.scrollIntoViewIfNeeded()
    expect(await page.locator(PHONE).boundingBox()).toMatchObject({
      y: expect.toSatisfy(function isOnScreen(top: number) {
        return top >= 0 && top < 400
      }),
    })
    await page.close()
  }, 60000)

  test('only the choice that is pointed at or focused plays', async function playsOne() {
    const page = await openDesignPage('')

    await page.getByRole('tab', { name: 'Movement' }).click()

    const swing = page.getByRole('radio', { name: 'Swing' })
    const float = page.getByRole('radio', { name: 'Float' })
    const swingAtRest = await swing.innerHTML()
    const floatAtRest = await float.innerHTML()

    // A press alone plays it too, for a finger and for the keys.
    await swing.focus()
    await expect
      .poll(function readSwing() {
        return swing.innerHTML()
      })
      .not.toBe(swingAtRest)
    expect(await float.innerHTML()).toBe(floatAtRest)
    await page.close()
  }, 60000)
})
