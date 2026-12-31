import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from '../build-steps/open-built-site.mjs'

const CARD_PICTURE_FILES = '**/_expo/static/js/web/*-card-picture-*'
// Long enough for a page that never stops asking to be caught.
const TIME_TO_ASK_AGAIN = 2000
const SLOW_ANSWER = 2000

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

async function openPage(path) {
  const page = await site.browser.newPage({
    viewport: { width: 1280, height: 900 },
  })

  await page.goto(`${site.address}${path}`)
  await page.locator('#page-turn').waitFor({ state: 'attached' })
  await page.waitForTimeout(1500)

  return page
}

// As if the connection was gone, or a deploy had taken the files away.
async function loseCardPictureFiles(page) {
  const lostAddresses = []

  await page.route(CARD_PICTURE_FILES, function loseFile(route) {
    lostAddresses.push(route.request().url())

    return route.abort()
  })

  return lostAddresses
}

function listRepeated(addresses) {
  return addresses.filter(function isRepeated(address, place) {
    return addresses.indexOf(address) != place
  })
}

function follow(page, address) {
  return page.evaluate(function pressLink(href) {
    document.querySelector(`a[href="${href}"]`).click()
  }, address)
}

function countEmptyCards(place) {
  const cardPictures = [
    ...place.querySelectorAll('[data-testid=gallery-card-picture]'),
  ]
  const firstCardPictures = cardPictures.slice(0, 9)

  return firstCardPictures.filter(function isEmpty(cardPicture) {
    return cardPicture.childElementCount == 0
  }).length
}

// React leaves its marks on every element that it looks after. A picture from
// the build has none.
function countCardsThatWork(place) {
  const cardPictures = [
    ...place.querySelectorAll('[data-testid=gallery-card-picture]'),
  ]

  return cardPictures.filter(function isAlive({ firstElementChild }) {
    return Object.keys(firstElementChild ?? {}).some(function isMark(name) {
      return name.startsWith('__react')
    })
  }).length
}

function describeLateCardPictures() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('without a connection, all components say so, ask only once, and come after "Try again"', async function offersToTryAgain() {
    const page = await openPage('/components/button')
    const lostAddresses = await loseCardPictureFiles(page)

    await follow(page, '/components')

    const message = page.locator('#page-wait').getByRole('alert')

    await message.waitFor()
    await page.waitForTimeout(TIME_TO_ASK_AGAIN)

    expect(await message.innerText()).toContain("didn't load")
    expect(lostAddresses.length).toBeGreaterThan(0)
    expect(listRepeated(lostAddresses)).toEqual([])

    await page.unroute(CARD_PICTURE_FILES)
    await message.getByRole('button', { name: 'Try again' }).click()

    const allComponents = page.locator('#docs-page:has(#forms)')

    await allComponents.waitFor({ state: 'attached' })

    expect(await message.count()).toBe(0)
    expect(await allComponents.evaluate(countEmptyCards)).toBe(0)
    await page.close()
  }, 40000)

  test('opened directly without its card pictures, all components say so, keep their built copies, and come after "Try again"', async function saysSoOnDirectVisit() {
    const page = await site.browser.newPage({
      viewport: { width: 1280, height: 900 },
    })

    await loseCardPictureFiles(page)
    await page.goto(`${site.address}/components`)

    const message = page.locator('#page-wait').getByRole('alert')
    const allComponents = page.locator('#docs-page:has(#forms)')

    await message.waitFor()

    expect(await message.innerText()).toContain("didn't load")
    expect(await allComponents.evaluate(countEmptyCards)).toBe(0)

    await page.unroute(CARD_PICTURE_FILES)
    await message.getByRole('button', { name: 'Try again' }).click()
    await expect
      .poll(function countLivingCards() {
        return allComponents.evaluate(countCardsThatWork)
      })
      .toBeGreaterThan(0)

    expect(await message.count()).toBe(0)
    await page.close()
  }, 40000)

  test('all components come when the page is opened anew', async function worksOnNextVisit() {
    const page = await openPage('/components/button')

    await loseCardPictureFiles(page)
    await follow(page, '/components')
    await page.locator('#page-wait').getByRole('alert').waitFor()
    await page.unroute(CARD_PICTURE_FILES)

    await follow(page, '/components/slider')
    await expect
      .poll(function readTitle() {
        return page.locator('#docs-scroller #stage-title').innerText()
      })
      .toBe('Slider')
    await follow(page, '/components')

    const allComponents = page.locator('#docs-page:has(#forms)')

    await allComponents.waitFor({ state: 'attached' })

    expect(await allComponents.evaluate(countEmptyCards)).toBe(0)
    await page.close()
  }, 40000)

  test('a card whose picture is lost stays a link, and asks again when somebody comes back to it', async function asksAgain() {
    const page = await openPage('/components')
    const lostAddresses = await loseCardPictureFiles(page)
    const lastCard = page.locator('#docs-page a[href^="/components/"]').last()
    const lastCardPicture = lastCard.getByTestId('gallery-card-picture')
    const firstGroup = page.locator('#docs-page #screens')

    function countLastCardPicture() {
      return lastCardPicture.evaluate(function countParts(cardPicture) {
        return cardPicture.childElementCount
      })
    }

    await lastCard.scrollIntoViewIfNeeded()
    await page.waitForTimeout(TIME_TO_ASK_AGAIN)

    expect(lostAddresses.length).toBeGreaterThan(0)
    expect(listRepeated(lostAddresses)).toEqual([])
    expect(await countLastCardPicture()).toBe(0)

    await page.unroute(CARD_PICTURE_FILES)
    await firstGroup.scrollIntoViewIfNeeded()
    await page.waitForTimeout(500)
    await lastCard.scrollIntoViewIfNeeded()

    await expect.poll(countLastCardPicture).toBe(1)
    await page.close()
  }, 40000)

  test('a link to a group arrives once the first pictures of that group are there', async function showsLinkedGroup() {
    const page = await openPage('/components/button')

    await page
      .getByRole('banner')
      .getByRole('link', { name: 'Components' })
      .hover()

    const groupLink = page.locator('a[href="/components#overlays"]')

    await groupLink.waitFor()

    const askedAt = []

    // Slow enough to see an empty card.
    await page.route(CARD_PICTURE_FILES, async function sendLater(route) {
      askedAt.push(performance.now())
      await new Promise(function wait(resolve) {
        setTimeout(resolve, SLOW_ANSWER)
      })
      await route.continue()
    })
    await groupLink.click()

    const linkedGroup = page.locator('#docs-page #overlays')

    await linkedGroup.waitFor({ state: 'attached' })

    // One after the other, the last of them would come after fifteen waits.
    const askedBeforeFirstAnswer = askedAt.filter(function isEarly(time) {
      return time < askedAt[0] + SLOW_ANSWER
    })

    expect(askedBeforeFirstAnswer.length).toBeGreaterThanOrEqual(9)
    expect(await linkedGroup.evaluate(countEmptyCards)).toBe(0)
    await expect
      .poll(async function readTopOfGroup() {
        const { y: topOfGroup } = await linkedGroup.boundingBox()

        return topOfGroup >= 0 && topOfGroup < 300
      })
      .toBe(true)
    await page.close()
  }, 40000)

  test('an address with a group opens there and draws it', async function opensAtGroup() {
    const page = await openPage('/components#overlays')
    const linkedGroup = page.locator('#docs-page #overlays')

    await expect
      .poll(function countEmpty() {
        return linkedGroup.evaluate(countEmptyCards)
      })
      .toBe(0)

    const { y: topOfGroup } = await linkedGroup.boundingBox()

    expect(topOfGroup).toBeGreaterThanOrEqual(0)
    expect(topOfGroup).toBeLessThan(300)
    await page.close()
  }, 40000)
}

describe('card pictures that come after the page', describeLateCardPictures)
