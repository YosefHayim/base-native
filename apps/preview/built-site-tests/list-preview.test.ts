import type { BrowserContextOptions, Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

const LONG_ENOUGH_TO_LOAD = 20_000

const laptop = { width: 1280, height: 800 }

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openPage(
  path: string,
  browserSettings: BrowserContextOptions = {},
) {
  const context = await site.browser.newContext({
    viewport: laptop,
    ...browserSettings,
  })
  const page = await context.newPage()

  await page.goto(`${site.address}${path}`, { waitUntil: 'load' })
  await page.waitForSelector('#stage-phones [data-testid=device]')

  return page
}

function readLink(page: Page, name: string) {
  return page.locator(`#docs-list a[href="/components/${name}"]`)
}

// The name of the component in front of the card, or null.
function readShownName(page: Page) {
  return page.evaluate(function readFrontRoom() {
    const card = document.querySelector('#preview-card[data-open=true]')
    const front = card?.querySelector<HTMLIFrameElement>(
      '[data-place=front] iframe,[data-place=fading-in] iframe',
    )
    const piece = front?.contentDocument?.querySelector('#piece')

    if (
      front?.contentWindow == null ||
      piece == null ||
      piece.textContent == ''
    ) {
      return null
    }

    return front.contentWindow.location.pathname.replace('/components/', '')
  })
}

async function expectShown(page: Page, name: string) {
  await expect
    .poll(
      function readName() {
        return readShownName(page)
      },
      { timeout: LONG_ENOUGH_TO_LOAD },
    )
    .toBe(name)
}

async function readEdges(page: Page, selector: string) {
  const edges = await page.locator(selector).first().boundingBox()

  if (edges == null) {
    throw new Error(`${selector} cannot be seen`)
  }

  return edges
}

beforeAll(openSite, 60_000)
afterAll(closeSite)

describe('the preview card of the list', { timeout: 60_000 }, () => {
  test('a name that somebody rests on shows its component, and only that one loads', async () => {
    const page = await openPage('/components/button')
    const loadedPages: string[] = []

    page.on('response', function rememberPage(response) {
      const path = new URL(response.url()).pathname

      const isPage = response.request().resourceType() == 'document'

      // The phones of the open component may still load theirs.
      if (isPage && path != '/on-device') {
        loadedPages.push(path)
      }
    })

    await readLink(page, 'toggle').hover()
    await expectShown(page, 'toggle')
    expect(loadedPages).toEqual(['/preview-room'])

    await readLink(page, 'toggle-group').hover()
    await expectShown(page, 'toggle-group')
    expect(loadedPages).toEqual(['/preview-room', '/preview-room'])

    // Every further component loads into one of the two pages.
    await readLink(page, 'copy-button').hover()
    await expectShown(page, 'copy-button')
    expect(loadedPages).toHaveLength(2)

    await page.context().close()
  })

  test('the card stands between the list and the phones, also at the end of the list', async () => {
    const page = await openPage('/components/button')

    for (const name of ['button-group', 'split-button']) {
      await readLink(page, name).hover()
      await expectShown(page, name)
      await page.waitForTimeout(600)

      const list = await readEdges(page, '#docs-list')
      const card = await readEdges(page, '#preview-paper')
      const phone = await readEdges(page, '#stage-phones [data-testid=device]')

      expect(card.x).toBeGreaterThan(list.x + list.width)
      expect(card.x + card.width).toBeLessThan(phone.x)
      expect(card.y).toBeGreaterThan(60)
      expect(card.y + card.height).toBeLessThan(laptop.height)
    }

    await page.context().close()
  })

  test('a mouse on its way over the names loads nothing', async () => {
    const page = await openPage('/components/button')

    // All at once, because a real mouse gets slow on a busy computer.
    await page.evaluate(function crossTheNames() {
      const list = document.querySelector('#docs-list')

      if (list == null) {
        throw new Error('The list is missing')
      }

      const names = list.querySelectorAll('[role=group] a:not([aria-current])')

      for (const name of names) {
        name.dispatchEvent(new PointerEvent('pointerover', { bubbles: true }))
      }

      list.dispatchEvent(new PointerEvent('pointerleave'))
    })
    await page.waitForTimeout(500)

    expect(await page.locator('#preview-card').count()).toBe(0)
    await page.context().close()
  })

  test('it goes away with Escape, with a press and when the mouse leaves', async () => {
    const page = await openPage('/components/button')

    async function expectGone() {
      await expect
        .poll(function isOpen() {
          return page.locator('#preview-card[data-open=true]').count()
        })
        .toBe(0)
    }

    await readLink(page, 'toggle').hover()
    await expectShown(page, 'toggle')
    await page.keyboard.press('Escape')
    await expectGone()

    await readLink(page, 'copy-button').hover()
    await expectShown(page, 'copy-button')
    await page.mouse.move(900, 400)
    await expectGone()

    await readLink(page, 'speed-dial').hover()
    await expectShown(page, 'speed-dial')
    await readLink(page, 'speed-dial').click()
    await expectGone()

    await page.context().close()
  })

  test('the open page and a finger get no card', async () => {
    const page = await openPage('/components/button')

    await readLink(page, 'button').hover()
    await page.waitForTimeout(600)
    expect(await page.locator('#preview-card').count()).toBe(0)
    await page.context().close()

    const phonePage = await openPage('/components/button', {
      hasTouch: true,
      isMobile: true,
    })

    await readLink(phonePage, 'toggle').hover()
    await phonePage.waitForTimeout(600)
    expect(await phonePage.locator('#preview-card').count()).toBe(0)
    await phonePage.context().close()
  })

  test('the component plays by itself, and stands still with less motion', async () => {
    function readSwitches() {
      const frame = document.querySelector<HTMLIFrameElement>(
        '[data-place=front] iframe,[data-place=fading-in] iframe',
      )

      if (frame?.contentDocument == null) {
        throw new Error('The card shows no component')
      }

      const switches = [
        ...frame.contentDocument.querySelectorAll<HTMLInputElement>(
          '[role=switch]',
        ),
      ]

      return switches
        .map(function readState(shownSwitch) {
          return shownSwitch.ariaChecked ?? String(shownSwitch.checked)
        })
        .join(' ')
    }

    // The first switch is pressed after 0.6 seconds and the next one after 1.1.
    async function readTwoMoments(reducedMotion: 'no-preference' | 'reduce') {
      const page = await openPage('/components/toggle', { reducedMotion })

      await page.locator('#docs-list').getByText('Forms').click()
      await page.waitForTimeout(400)
      await readLink(page, 'switch').hover()
      await expectShown(page, 'switch')

      const firstMoment = await page.evaluate(readSwitches)

      await page.waitForTimeout(1200)

      const nextMoment = await page.evaluate(readSwitches)

      await page.context().close()

      return { firstMoment, nextMoment }
    }

    const playing = await readTwoMoments('no-preference')
    const still = await readTwoMoments('reduce')

    expect(playing.nextMoment).not.toBe(playing.firstMoment)
    expect(still.nextMoment).toBe(still.firstMoment)
    expect(still.firstMoment).not.toBe('')
  })
})
