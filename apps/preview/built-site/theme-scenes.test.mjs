import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// Each scene carries its own name in the script that holds it.
async function listLoadedScenes(path) {
  const page = await site.browser.newPage()
  const scripts = []

  page.on('response', function rememberScript(response) {
    if (response.request().resourceType() == 'script') {
      scripts.push(response.text())
    }
  })

  await page.goto(`${site.address}${path}`, { waitUntil: 'networkidle' })

  const texts = await Promise.all(scripts)

  return ['skeleton', 'air-cushion', 'octopus'].filter(
    function isLoaded(sceneName) {
      return texts.some(function holdsScene(text) {
        return text.includes(`name:'${sceneName}',secondsToDark`)
      })
    },
  )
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
    expect(await listLoadedScenes('/components/table')).toEqual(['skeleton'])
  }, 30000)

  test('the page of the theme button loads every scene', async function loadsAll() {
    expect(await listLoadedScenes('/components/theme-toggle')).toEqual([
      'skeleton',
      'air-cushion',
      'octopus',
    ])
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
      .poll(
        function readLetGo() {
          return readThemes(page)
        },
        { timeout: 5000 },
      )
      .toEqual({ shown: 'dark', saved: 'dark' })
  }, 30000)
}

describe('the scenes of the theme button', describeThemeScenes)
