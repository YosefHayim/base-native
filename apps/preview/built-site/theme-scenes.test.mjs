import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

const SCENE_NAMES = ['skeleton', 'air-cushion', 'octopus']

// Each scene carries its own name in the script that holds it.
async function openAndWatchScenes(path) {
  const page = await site.browser.newPage()
  const scripts = []

  page.on('response', async function rememberScript(response) {
    if (response.request().resourceType() == 'script') {
      const script = await response.text().catch(function leftThePage() {
        return ''
      })

      scripts.push(script)
    }
  })

  await page.goto(`${site.address}${path}`)

  function listLoadedScenes() {
    return SCENE_NAMES.filter(function isLoaded(sceneName) {
      return scripts.some(function holdsScene(script) {
        return script.includes(`name:'${sceneName}',secondsToDark`)
      })
    })
  }

  // Playwright's own wait for a quiet network sometimes never ends.
  async function waitForLastScript() {
    let earlierCount = -1

    while (earlierCount != scripts.length) {
      earlierCount = scripts.length
      await page.waitForTimeout(1000)
    }
  }

  return { page, listLoadedScenes, waitForLastScript }
}

async function holdRope() {
  const page = await site.browser.newPage()

  await page.goto(`${site.address}/components/table`)

  const button = page.getByRole('button', { name: 'Dark theme' })
  await button.waitFor()

  // The skeleton comes after the page itself. Its button is 44 wide.
  await expect
    .poll(async function readWidth() {
      const box = await button.boundingBox()

      return box.width
    })
    .toBe(44)

  const { x, y } = await button.boundingBox()
  await page.mouse.move(x + 22, y + 22)

  await expect
    .poll(function isRopeOut() {
      return page.locator('#theme-scene div').last().isVisible()
    })
    .toBe(true)

  await page.mouse.down()
  await page.mouse.move(x - 20, y + 400, { steps: 20 })

  return page
}

function readThemes(page) {
  return page.evaluate(function readShownAndSaved() {
    return {
      shown: document.documentElement.getAttribute('data-theme'),
      saved: window.localStorage.getItem('touchmade-theme'),
    }
  })
}

function describeThemeScenes() {
  beforeAll(openSite)
  afterAll(closeSite)

  test('a page only loads the skeleton of its top button', async function loadsOne() {
    const { page, listLoadedScenes, waitForLastScript } =
      await openAndWatchScenes('/components/table')

    await expect.poll(listLoadedScenes).toEqual(['skeleton'])

    await waitForLastScript()

    expect(listLoadedScenes()).toEqual(['skeleton'])
    await page.close()
  }, 30000)

  test('the page of the theme button loads every scene', async function loadsAll() {
    const { page, listLoadedScenes, waitForLastScript } =
      await openAndWatchScenes('/components/theme-toggle')

    await expect.poll(listLoadedScenes).toEqual(SCENE_NAMES)
    // Scripts that are still on their way can't be read once the site closes.
    await waitForLastScript()
    await page.close()
  }, 30000)

  test('a pulled rope saves the theme only when it is let go', async function savesLate() {
    const page = await holdRope()

    await expect
      .poll(function readHeld() {
        return readThemes(page)
      })
      .toEqual({ shown: 'dark', saved: null })

    await page.mouse.up()

    await expect
      .poll(function readLetGo() {
        return readThemes(page)
      })
      .toEqual({ shown: 'dark', saved: 'dark' })
  }, 30000)
}

describe('the scenes of the theme button', describeThemeScenes)
