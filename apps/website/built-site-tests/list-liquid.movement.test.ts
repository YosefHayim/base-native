import type { BrowserContextOptions, Locator, Page } from 'playwright'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import type { BuiltSite } from '../build-steps/open-built-site.ts'
import { openBuiltSite } from '../build-steps/open-built-site.ts'

// Where the highlight and the group titles are in one picture of the screen.
interface ListPicture {
  mark: number
  markHeight: number
  isShown: boolean
  isOnCurrent: boolean
  titles: number[]
}

declare global {
  interface Window {
    readList: () => ListPicture
    watchList: (milliseconds: number) => Promise<ListPicture[]>
  }
}

const desktop = { width: 1440, height: 900 }

let site: BuiltSite

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openList(browserSettings: BrowserContextOptions = {}) {
  const context = await site.browser.newContext({
    viewport: desktop,
    ...browserSettings,
  })
  const page = await context.newPage()

  await page.goto(`${site.address}/components/button`, { waitUntil: 'load' })
  await page.waitForSelector('#touchmade-cursors', { state: 'attached' })
  // The list doesn't follow the mouse before its highlight has woken up.
  await page.waitForSelector('#docs-list-mark[data-shown=true]', {
    state: 'attached',
  })
  await page.evaluate(installWatch)

  return page
}

// Notes for every picture where the highlight and the groups are.
function installWatch() {
  const list = document.querySelector('#docs-list-groups')
  const mark = document.querySelector<HTMLElement>('#docs-list-mark')
  const last = mark?.querySelector(
    '[data-testid=mark-hovered]',
  )?.lastElementChild

  if (list == null || mark == null || last == null) {
    throw new Error('The list or its highlight is missing')
  }

  window.readList = function readList() {
    const top = mark.getBoundingClientRect().top
    const titles = [...list.querySelectorAll('[aria-expanded]')]

    return {
      mark: top,
      markHeight: last.getBoundingClientRect().bottom - top,
      isShown: mark.getAttribute('data-shown') == 'true',
      isOnCurrent: mark.getAttribute('data-current') == 'true',
      titles: titles.map(function readTop(title) {
        return title.getBoundingClientRect().top
      }),
    }
  }

  window.watchList = async function watchList(milliseconds) {
    const pictures: ListPicture[] = []
    const start = performance.now()

    while (performance.now() - start < milliseconds) {
      await new Promise(requestAnimationFrame)
      pictures.push(window.readList())
    }

    return pictures
  }
}

function readList(page: Page) {
  return page.evaluate(function read() {
    return window.readList()
  })
}

function watchList(page: Page, milliseconds: number) {
  return page.evaluate(function watch(time: number) {
    return window.watchList(time)
  }, milliseconds)
}

function findRow(page: Page, name: string) {
  return page.locator(`#docs-list a[href="/components/${name}"]`)
}

function findTitle(page: Page, name: string) {
  return page
    .locator('#docs-list-groups [aria-expanded]')
    .filter({ hasText: name })
}

async function readBox(part: Locator) {
  const box = await part.boundingBox()

  if (box == null) {
    throw new Error('The part of the list cannot be seen')
  }

  return box
}

async function pointAt(page: Page, row: Locator) {
  const { x, y, width, height } = await readBox(row)

  await page.mouse.move(x + width / 2, y + height / 2)
}

async function expectMarkOn(page: Page, row: Locator) {
  const { y, height } = await readBox(row)

  await expect
    .poll(async function readDistance() {
      const { mark, markHeight, isShown } = await readList(page)
      const distance = Math.abs(mark - y) + Math.abs(markHeight - height)

      return isShown && distance < 0.6
    })
    .toBe(true)
}

function readSteps(numbers: number[]) {
  return numbers.slice(1).map(function readStep(number, place) {
    const numberBefore = numbers[place]

    if (numberBefore == undefined) {
      throw new Error('A step has no number before it')
    }

    return number - numberBefore
  })
}

beforeAll(openSite, 60_000)
afterAll(closeSite)

describe('the highlight of the list', { timeout: 30_000 }, () => {
  test('it flows from row to row without going out, and stretches on its way', async () => {
    const page = await openList()

    await pointAt(page, findRow(page, 'button-group'))
    await expectMarkOn(page, findRow(page, 'button-group'))

    const watching = watchList(page, 700)

    await pointAt(page, findRow(page, 'toggle-group'))

    const pictures = await watching
    const heights = pictures.map(function readHeight({ markHeight }) {
      return markHeight
    })
    const tops = pictures.map(function readTop({ mark }) {
      return mark
    })

    expect(
      pictures.every(function isShown(picture) {
        return picture.isShown
      }),
    ).toBe(true)
    expect(Math.max(...heights)).toBeGreaterThan(36)
    // Many places on the way, and never back by more than a pixel.
    expect(new Set(tops).size).toBeGreaterThan(8)
    expect(Math.min(...readSteps(tops))).toBeGreaterThan(-1.5)
    await expectMarkOn(page, findRow(page, 'toggle-group'))
    await page.context().close()
  })

  test('a quick mouse over twelve rows is followed within a third of a second', async () => {
    const page = await openList()
    const lastRow = findRow(page, 'play-button')

    await pointAt(page, findRow(page, 'button-group'))
    await expectMarkOn(page, findRow(page, 'button-group'))

    const { y } = await readBox(lastRow)

    await pointAt(page, lastRow)
    await page.waitForTimeout(330)

    const { mark } = await readList(page)

    expect(Math.abs(mark - y)).toBeLessThan(4)
    await page.context().close()
  })

  test('it goes back to the open page, or fades when that one is out of view', async () => {
    const page = await openList()

    await pointAt(page, findRow(page, 'toggle'))
    await expectMarkOn(page, findRow(page, 'toggle'))
    await page.mouse.move(900, 500)
    await expectMarkOn(page, findRow(page, 'button'))
    expect((await readList(page)).isOnCurrent).toBe(true)

    await pointAt(page, findTitle(page, 'Actions'))
    await findTitle(page, 'Actions').click()
    await page.waitForTimeout(800)
    await page.mouse.move(900, 500)
    await expect
      .poll(async function isShown() {
        const { isShown } = await readList(page)

        return isShown
      })
      .toBe(false)
    await page.context().close()
  })

  test('it finds the row under a mouse that rests while the list scrolls', async () => {
    const page = await openList()

    await pointAt(page, findRow(page, 'toggle'))
    await expectMarkOn(page, findRow(page, 'toggle'))
    await page.mouse.wheel(0, 70)
    await page.waitForTimeout(500)
    await expectMarkOn(page, findRow(page, 'theme-toggle'))
    await page.context().close()
  })

  test('it follows the visible focus of the keyboard', async () => {
    const page = await openList()

    await page.keyboard.press('/')
    await page.keyboard.press('ArrowDown')
    await page.keyboard.press('ArrowDown')

    const focusedRow = page.locator('#docs-list a:focus-visible')

    expect(await focusedRow.count()).toBe(1)
    await expectMarkOn(page, focusedRow)
    await page.context().close()
  })

  test('the filter leaves it on a row that is there', async () => {
    const page = await openList()

    await pointAt(page, findRow(page, 'toggle'))
    await page.locator('#docs-list-filter').fill('button')
    await page.waitForTimeout(900)

    const place = await page.evaluate(function readRowUnderMouse() {
      const list = document.querySelector('#docs-list-groups')

      if (list == null) {
        throw new Error('The list is missing')
      }

      const { mark, markHeight } = window.readList()
      const rows = [...list.querySelectorAll('a')]

      return rows.some(function isUnderMark(row) {
        const { top, height } = row.getBoundingClientRect()

        return Math.abs(top - mark) + Math.abs(height - markHeight) < 0.6
      })
    })

    expect(place).toBe(true)
    await page.context().close()
  })

  // The front page builds the list while it is still hidden.
  test('in the drawer it lies on the row under the mouse, and then goes back to the open page', async () => {
    const context = await site.browser.newContext({ viewport: desktop })
    const page = await context.newPage()

    await page.goto(`${site.address}/`, { waitUntil: 'load' })
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })
    await page
      .getByRole('button', { name: 'Open the list of components' })
      .click()
    await page.evaluate(installWatch)
    await page.waitForTimeout(600)
    await pointAt(page, findTitle(page, 'Screens'))
    await expectMarkOn(page, findTitle(page, 'Screens'))
    await page.mouse.move(900, 500)
    await expect
      .poll(async function isBack() {
        const { isOnCurrent } = await readList(page)

        return isOnCurrent
      })
      .toBe(true)
    await context.close()
  })

  test('the drawer closes with Escape and with a press outside', async () => {
    const context = await site.browser.newContext({ viewport: desktop })
    const page = await context.newPage()
    const menuButton = page.getByRole('button', {
      name: 'Open the list of components',
    })
    const list = page.locator('#docs-list')

    await page.goto(`${site.address}/`, { waitUntil: 'load' })
    await page.waitForSelector('#touchmade-cursors', { state: 'attached' })

    await menuButton.click()
    await list.waitFor({ state: 'visible' })
    await page.keyboard.press('Escape')
    await list.waitFor({ state: 'hidden' })

    await menuButton.click()
    await list.waitFor({ state: 'visible' })
    await page.mouse.click(900, 130)
    await list.waitFor({ state: 'hidden' })
    await context.close()
  })

  test('with less motion it only changes its place', async () => {
    const page = await openList({ reducedMotion: 'reduce' })

    await pointAt(page, findRow(page, 'button-group'))

    const watching = watchList(page, 400)

    await pointAt(page, findRow(page, 'toggle-group'))

    const pictures = await watching
    const places = pictures.map(function readTop({ mark }) {
      return Math.round(mark)
    })

    expect(new Set(places).size).toBeLessThanOrEqual(2)
    await expectMarkOn(page, findRow(page, 'toggle-group'))
    await page.context().close()
  })

  test('a finger sees no highlight, only the page that is open', async () => {
    const page = await openList({ hasTouch: true })

    await findRow(page, 'toggle').evaluate(function touch(row) {
      const { left, top } = row.getBoundingClientRect()

      row.dispatchEvent(
        new PointerEvent('pointermove', {
          bubbles: true,
          pointerType: 'touch',
          clientX: left + 20,
          clientY: top + 10,
        }),
      )
    })
    await page.waitForTimeout(300)
    await expectMarkOn(page, findRow(page, 'button'))
    await page.context().close()
  })
})

describe('opening a group of the list', { timeout: 30_000 }, () => {
  async function pressForms(page: Page) {
    const forms = findTitle(page, 'Forms')

    await pointAt(page, forms)
    await page.mouse.down()
    await page.mouse.up()
  }

  async function closeActions(page: Page) {
    await findTitle(page, 'Actions').click()
    await page.waitForTimeout(900)
  }

  // The groups below Forms, which is the fourth title.
  function readBelow({ titles }: ListPicture) {
    return titles.slice(4)
  }

  function readFirstBelow(picture: ListPicture) {
    const [firstTitle] = readBelow(picture)

    if (firstTitle == undefined) {
      throw new Error('No group lies below Forms')
    }

    return firstTitle
  }

  test('the groups below move down in one piece, without a jump', async () => {
    const page = await openList()

    await closeActions(page)

    const before = await readList(page)
    const watching = watchList(page, 900)

    await pressForms(page)

    const pictures = await watching

    for (const picture of pictures) {
      const first = readFirstBelow(picture)
      const firstBefore = readFirstBelow(before)
      const others = readBelow(picture).slice(1)
      const othersBefore = readBelow(before).slice(1)

      expect(picture.titles.slice(0, 4)).toEqual(before.titles.slice(0, 4))

      for (const [place, other] of others.entries()) {
        const otherBefore = othersBefore[place]

        if (otherBefore == undefined) {
          throw new Error('A group was not there before')
        }

        const distance = otherBefore - firstBefore

        expect(other - first).toBeCloseTo(distance, 0)
      }
    }

    const seenPlaces = pictures
      .map(readFirstBelow)
      .filter(function isInView(top) {
        return top < 850
      })

    // The first place is where it was, and each step leads on.
    expect(seenPlaces[0]).toBeCloseTo(readFirstBelow(before), 0)
    expect(new Set(seenPlaces).size).toBeGreaterThan(8)
    expect(Math.min(...readSteps(seenPlaces))).toBeGreaterThanOrEqual(-0.1)
    await page.context().close()
  })

  test('a second press turns around from where it is', async () => {
    const page = await openList()

    await closeActions(page)

    const before = await readList(page)
    const watching = watchList(page, 1700)

    await pressForms(page)
    await page.waitForTimeout(110)
    await pressForms(page)

    const pictures = await watching
    const places = pictures.map(readFirstBelow)
    const longestStep = Math.max(...readSteps(places).map(Math.abs))
    const lastPlace = places.at(-1)

    if (lastPlace == undefined) {
      throw new Error('No picture of the movement was taken')
    }

    expect(Math.max(...places)).toBeGreaterThan(readFirstBelow(before) + 20)
    expect(Math.abs(lastPlace - readFirstBelow(before))).toBeLessThan(1)
    // The whole group is 2,220 pixels high. A jump would be a step like that.
    expect(longestStep).toBeLessThan(160)
    await page.context().close()
  })

  test('closing the last group does not throw its title away', async () => {
    const page = await openList({ viewport: { width: 1440, height: 420 } })
    const lastTitle = page.locator('#docs-list-groups [aria-expanded]').last()

    // The list gets shorter than its place, and the browser moves it.
    await lastTitle.click()
    await page.waitForTimeout(900)
    await page.locator('#docs-list-groups').evaluate(function scrollDown(list) {
      list.scrollTop += 150
    })
    await page.waitForTimeout(300)

    const watching = watchList(page, 900)

    await lastTitle.click()

    const pictures = await watching
    const places = pictures.map(function readLast({ titles }) {
      const lastTitlePlace = titles.at(-1)

      if (lastTitlePlace == undefined) {
        throw new Error('The list has no group title')
      }

      return lastTitlePlace
    })
    const longestStep = Math.max(...readSteps(places).map(Math.abs))
    const [firstPlace] = places
    const lastPlace = places.at(-1)

    if (firstPlace == undefined || lastPlace == undefined) {
      throw new Error('No picture of the movement was taken')
    }

    expect(Math.abs(lastPlace - firstPlace)).toBeGreaterThan(40)
    expect(longestStep).toBeLessThan(40)
    await page.context().close()
  })

  test('nothing of the movement stays behind', async () => {
    const page = await openList()

    await closeActions(page)
    await pressForms(page)
    await page.waitForTimeout(1000)

    const leftBehind = await page.evaluate(function countStyles() {
      return document.querySelectorAll(
        '#docs-list-groups [data-moving],#docs-list-groups a[style*=opacity],#docs-list-groups [data-testid=list-section][style*=transform]',
      ).length
    })

    expect(leftBehind).toBe(0)
    await page.context().close()
  })

  test('with less motion the group is there at once', async () => {
    const page = await openList({ reducedMotion: 'reduce' })

    await closeActions(page)

    const before = await readList(page)
    const watching = watchList(page, 500)

    await pressForms(page)

    const pictures = await watching
    const places = pictures.map(function readFirst(picture) {
      return Math.round(readFirstBelow(picture))
    })

    expect(new Set(places).size).toBeLessThanOrEqual(2)
    expect(places.at(-1)).toBeGreaterThan(readFirstBelow(before) + 2000)
    await page.context().close()
  })
})
