import type { Page, ViewportSize } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

interface NamedWindow extends ViewportSize {
  name: string
}

const windows: [NamedWindow, NamedWindow] = [
  { name: 'a laptop', width: 1280, height: 800 },
  { name: 'a phone', width: 390, height: 844 },
]

// Every kind of choice at once.
const CHOICES =
  'device=tablet&theme=dark&direction=rtl&view=code&variant=outline'

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// A browser that was never here before.
async function openPage(
  size: ViewportSize,
  address: string,
  hasScripts = true,
) {
  const { width, height } = size
  const context = await site.browser.newContext({
    viewport: { width, height },
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
  })
  const page = await context.newPage()

  if (hasScripts == false) {
    await page.route('**/*.js', function neverArrives(route) {
      return route.abort()
    })
  }

  await page.goto(`${site.address}${address}`)

  return page
}

async function openWakePage(size: ViewportSize, address: string) {
  const page = await openPage(size, address)

  // The line under the first section is drawn once everything is measured.
  await page.locator('#section-marker').waitFor()

  return page
}

function readAddress(page: Page) {
  const { pathname, search, hash } = new URL(page.url())

  return `${pathname}${search}${hash}`
}

function countHistory() {
  return window.history.length
}

function readCopiedText() {
  return navigator.clipboard.readText()
}

function readStageTheme() {
  return document
    .getElementById('stage-theme')
    ?.getAttribute('data-theme-scope')
}

function findDockButton(page: Page, name: string) {
  return page
    .locator('#stage-dock')
    .getByRole('button', { name, exact: true })
    .first()
}

function readSavedDevice() {
  return localStorage.getItem('touchmade-device')
}

function saveInBrowser(page: Page, choices: Record<string, string>) {
  return page.evaluate(function saveAll(notes: Record<string, string>) {
    for (const [key, word] of Object.entries(notes)) {
      localStorage.setItem(key, word)
    }
  }, choices)
}

function noteProblems(page: Page) {
  const problems: string[] = []

  page.on('pageerror', function noteProblem(problem) {
    problems.push(problem.message)
  })

  return problems
}

async function expectPressed(page: Page, name: string) {
  await expect
    .poll(function readPressed() {
      return findDockButton(page, name).getAttribute('aria-pressed')
    })
    .toBe('true')
}

async function expectChosenStage(page: Page) {
  await expectPressed(page, 'Tablet')
  expect(await findDockButton(page, 'Code').getAttribute('aria-pressed')).toBe(
    'true',
  )
  expect(await page.evaluate(readStageTheme)).toBe('dark')
  expect(await page.locator('#stage-code').innerText()).toContain('outline')
}

function describeSharedLinks() {
  beforeAll(openSite)
  afterAll(closeSite)

  describe.each(windows)(
    'in the window of $name',
    function describeWindow(size) {
      test('a copied link opens in another browser with everything that was chosen', async function carriesChoices() {
        const page = await openWakePage(size, `/components/button?${CHOICES}`)

        await expectChosenStage(page)
        await page.getByRole('button', { name: 'Copy link' }).click()
        await page.getByText('Link copied').waitFor()

        const copiedLink = new URL(await page.evaluate(readCopiedText))

        expect(copiedLink.href).toBe(
          `https://touchmade.dev/components/button?${CHOICES}&utm_source=share&utm_medium=copy-link`,
        )

        const otherPage = await openWakePage(
          size,
          `${copiedLink.pathname}${copiedLink.search}`,
        )

        await expectChosenStage(otherPage)
        await expect
          .poll(function readBar() {
            return readAddress(otherPage)
          })
          .toBe(`/components/button?${CHOICES}`)
      }, 40000)

      test('nobody sees the usual stage before the chosen one', async function hidesUsualStage() {
        const page = await openPage(
          size,
          '/components/button?device=web&theme=dark',
          false,
        )

        expect(await page.locator('#stage-middle').isVisible()).toBe(false)
        expect(await page.locator('#stage-dock').isVisible()).toBe(false)
        expect(await page.locator('#stage-title').isVisible()).toBe(true)
        expect(await page.evaluate(readStageTheme)).toBe('dark')
      }, 20000)
    },
  )

  test('without choices in its link, the page shows its component at once', async function showsUsualStage() {
    const page = await openPage(
      windows[0],
      '/components/button?utm_source=newsletter',
      false,
    )

    expect(await page.locator('#stage-dock').isVisible()).toBe(true)
  }, 20000)

  test('a choice stands in the address, and "Back" leaves the page at once', async function keepsBackShort() {
    const page = await openWakePage(windows[0], '/components/card')
    const steps = await page.evaluate(countHistory)

    for (const device of ['Tablet', 'Web', 'Tablet']) {
      await findDockButton(page, device).click()
      await expect
        .poll(function readBar() {
          return readAddress(page)
        })
        .toBe(`/components/card?device=${device.toLowerCase()}`)
    }

    expect(await page.evaluate(countHistory)).toBe(steps)

    await findDockButton(page, 'Phone').click()
    await expect
      .poll(function readBar() {
        return readAddress(page)
      })
      .toBe('/components/card')
  }, 30000)

  test('somebody who comes back from the next page finds the choices again', async function comesBack() {
    const page = await openWakePage(windows[0], '/components/button')

    await findDockButton(page, 'Code').click()
    await page.waitForURL('**/components/button?view=code')
    await page
      .locator('#docs-list')
      .getByRole('link', { name: 'Button group' })
      .click()
    await page.waitForURL('**/components/button-group')
    await page.goBack()

    await expectPressed(page, 'Code')
    expect(readAddress(page)).toBe('/components/button?view=code')
  }, 30000)

  test('the last chosen device is there on the next component and at the next visit', async function remembersDevice() {
    const page = await openWakePage(windows[0], '/components/button')

    await findDockButton(page, 'Tablet').click()
    await page.waitForURL('**/components/button?device=tablet')
    await page
      .locator('#docs-list')
      .getByRole('link', { name: 'Button group' })
      .click()
    await page.waitForURL('**/components/button-group?device=tablet')
    await expectPressed(page, 'Tablet')

    const problems = noteProblems(page)

    await page.goto(`${site.address}/components/card`)
    await expectPressed(page, 'Tablet')
    await expect
      .poll(function isStageThere() {
        return page.locator('#stage-dock').isVisible()
      })
      .toBe(true)

    // React would complain here if its first drawing were not the built one.
    expect(problems).toEqual([])
  }, 30000)

  test('nobody who chose the web sees phones first at the next visit', async function hidesPhones() {
    const page = await openPage(windows[0], '/components/button')

    await saveInBrowser(page, { 'touchmade-device': 'web' })
    await page.route('**/*.js', function neverArrives(route) {
      return route.abort()
    })
    await page.goto(`${site.address}/components/card`)

    expect(await page.locator('#stage-dock').isVisible()).toBe(false)
  }, 20000)

  test('a saved device of an older website is ignored', async function ignoresOldDevice() {
    const page = await openPage(windows[0], '/components/button')

    await saveInBrowser(page, { 'touchmade-device': 'watch' })
    await page.goto(`${site.address}/components/card`)
    await page.locator('#section-marker').waitFor()

    await expectPressed(page, 'Phone')
    expect(readAddress(page)).toBe('/components/card')
  }, 30000)

  test('the page works in a browser that refuses to remember anything', async function worksWithoutStorage() {
    const page = await openPage(windows[0], '/')
    const problems = noteProblems(page)

    await page.addInitScript(function refuseStorage() {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new DOMException('Refused', 'SecurityError')
        },
      })
    })
    await page.goto(`${site.address}/components/button`)
    await page.locator('#section-marker').waitFor()
    await findDockButton(page, 'Tablet').click()

    await expectPressed(page, 'Tablet')
    expect(problems).toEqual([])
  }, 30000)

  test("opening somebody's link changes nothing that was saved, and a press does", async function savesOnlyPresses() {
    const page = await openPage(windows[0], '/components/button')

    await saveInBrowser(page, { 'touchmade-device': 'tablet' })
    await page.goto(`${site.address}/components/button?device=web`)
    await page.locator('#section-marker').waitFor()
    await expectPressed(page, 'Web')
    expect(await page.evaluate(readSavedDevice)).toBe('tablet')

    await findDockButton(page, 'Phone').click()
    expect(await page.evaluate(readSavedDevice)).toBe('phone')
  }, 30000)

  test('a copied link of the phones shows phones to somebody who last chose the tablet, also after a reload', async function carriesUsualView() {
    const page = await openWakePage(windows[0], '/components/button')

    await page.getByRole('button', { name: 'Copy link' }).click()
    await page.getByText('Link copied').waitFor()

    const copiedLink = new URL(await page.evaluate(readCopiedText))
    const otherPage = await openPage(windows[0], '/components/card')

    await saveInBrowser(otherPage, { 'touchmade-device': 'tablet' })
    await otherPage.goto(
      `${site.address}${copiedLink.pathname}${copiedLink.search}`,
    )
    await otherPage.locator('#section-marker').waitFor()
    await expectPressed(otherPage, 'Phone')

    // The words of the shared link leave together with every word that isn't needed.
    await expect
      .poll(function readBar() {
        return readAddress(otherPage)
      })
      .toBe('/components/button?device=phone')

    await otherPage.reload()
    await otherPage.locator('#section-marker').waitFor()
    await expectPressed(otherPage, 'Phone')
  }, 30000)

  test('a link wins on its page, and the saved phones and theme stay as they were', async function keepsSavedChoices() {
    const page = await openWakePage(windows[0], '/components/button')

    // The link names phones, so the saved tablet makes way for them.
    await saveInBrowser(page, {
      'touchmade-device': 'tablet',
      'touchmade-phones': 'android',
      'touchmade-theme': 'light',
    })
    await page.goto(
      `${site.address}/components/button?phones=iphone&theme=dark`,
    )
    await page.locator('#section-marker').waitFor()

    const chosenPhones = page
      .locator('#stage-phone-switch')
      .getByRole('radio', { checked: true })

    await expect
      .poll(function readChosen() {
        return chosenPhones.innerText()
      })
      .toBe('iPhone')
    expect(await page.evaluate(readStageTheme)).toBe('dark')

    const saved = await page.evaluate(function readSaved() {
      return [
        localStorage.getItem('touchmade-phones'),
        localStorage.getItem('touchmade-theme'),
        document.documentElement.getAttribute('data-theme'),
      ]
    })

    expect(saved).toEqual(['android', 'light', 'light'])
  }, 30000)

  test('a broken link opens the usual page without an error', async function survivesBrokenLink() {
    const page = await openPage(windows[0], '/components/button')
    const problems = noteProblems(page)

    await page.goto(
      `${site.address}/components/button?device=toaster&variant=<img src=x>&size=lg&size=sm&view=%E0%A4%A`,
    )
    await page.locator('#section-marker').waitFor()
    await expect
      .poll(function readBar() {
        return readAddress(page)
      })
      .toBe('/components/button')

    expect(await page.locator('#stage-dock').isVisible()).toBe(true)
    expect(await page.locator('img[src=x]').count()).toBe(0)
    expect(problems).toEqual([])
  }, 30000)

  test('search engines are sent to one plain address for every link', async function hasOneAddress() {
    const page = await openPage(
      windows[0],
      `/components/button?${CHOICES}`,
      false,
    )

    expect(await page.locator('link[rel=canonical]').getAttribute('href')).toBe(
      'https://touchmade.dev/components/button',
    )
  }, 20000)
}

describe('links that carry what somebody chose', describeSharedLinks)
