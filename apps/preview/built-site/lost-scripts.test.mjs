import { readFileSync } from 'node:fs'
import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { builtFolder, openBuiltSite } from './open-built-site.mjs'

const PATH = '/components/button'

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

function findSharedScript() {
  const builtPage = readFileSync(`${builtFolder}${PATH}.html`, 'utf8')
  const [, afterScript] = builtPage.split('src="/_expo/static/js/web/__shared-')
  const [name] = afterScript.split('"')

  return `**/__shared-${name}`
}

async function openPage() {
  const page = await site.browser.newPage()
  const visits = []

  page.on('request', function noteVisit(request) {
    const isOwnVisit = request.frame() == page.mainFrame()

    if (request.isNavigationRequest() && isOwnVisit) {
      visits.push(request.url())
    }
  })

  return { page, visits }
}

// React leaves its marks on every element that it looks after.
function isAlive(main) {
  return Object.keys(main).some(function isMark(name) {
    return name.startsWith('__react')
  })
}

async function waitUntilAlive(page) {
  await expect
    .poll(function readMain() {
      return page.locator('[role=main]').evaluate(isAlive)
    })
    .toBe(true)
}

function describeLostScripts() {
  beforeAll(openSite, 60_000)
  afterAll(closeSite)

  test('a page that lost one of its scripts loads once more by itself and then works', async function loadsOnceMore() {
    const { page, visits } = await openPage()

    await page.route(
      findSharedScript(),
      function loseFile(route) {
        return route.abort()
      },
      { times: 1 },
    )
    await page.goto(`${site.address}${PATH}`)
    await waitUntilAlive(page)

    expect(visits.length).toBe(2)
    expect(await page.getByRole('alert').count()).toBe(0)
    await page.close()
  }, 30_000)

  test('a page that loses the script again keeps its words, says so, and offers to try again', async function saysSo() {
    const { page, visits } = await openPage()
    const sharedScript = findSharedScript()

    await page.route(sharedScript, function loseFile(route) {
      return route.abort()
    })
    await page.goto(`${site.address}${PATH}`)

    const message = page.getByRole('alert')

    await message.waitFor()

    expect(await message.innerText()).toContain("didn't load")
    expect(visits.length).toBe(2)
    expect(await page.locator('[role=main]').innerText()).toContain('Button')

    await page.unroute(sharedScript)
    await message.getByRole('button', { name: 'Try again' }).click()
    await waitUntilAlive(page)

    expect(await message.count()).toBe(0)
    await page.close()
  }, 30_000)
}

describe('a page that lost one of its own scripts', describeLostScripts)
