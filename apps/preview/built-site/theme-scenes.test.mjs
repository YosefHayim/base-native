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
      scripts.push(await response.text())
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

  return { page, listLoadedScenes }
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

// Presses a box and notes, picture by picture, what a visitor could see.
async function watchScene(sceneName) {
  const page = await site.browser.newPage()

  await page.goto(`${site.address}/components/theme-toggle`)
  await page.waitForLoadState('networkidle')

  // Inside the drawn phones a scene only plays on their screens.
  await page.getByRole('button', { name: 'Web', exact: true }).click()

  // The second one copies the name.
  const box = page.locator(`[role=button][aria-label$=" ${sceneName}"]`).first()
  await box.waitFor()
  await page.waitForLoadState('networkidle')

  const oldTheme = await page.locator('html').getAttribute('data-theme')

  await box.evaluate(function startWatching(pressed) {
    window.fadingLinks = []
    window.drawingStrengths = []
    window.movingCopies = []
    window.hasShownACopy = false

    document.addEventListener('transitionrun', function noteFading(event) {
      if (event.target.localName == 'a') {
        window.fadingLinks.push(event.propertyName)
      }
    })

    function noteDrawing() {
      const drawing = document.querySelector('[data-scene-drawing]')

      if (drawing != null) {
        window.drawingStrengths.push(Number(getComputedStyle(drawing).opacity))
      }

      if (document.querySelector('[data-theme-scene-copy]') != null) {
        window.hasShownACopy = true
      }

      for (const {
        effect,
        playState,
        animationName,
      } of document.getAnimations()) {
        const copy = effect.target.closest('[data-theme-scene-copy]')

        if (copy != null && playState == 'running') {
          window.movingCopies.push(animationName)
        }
      }

      requestAnimationFrame(noteDrawing)
    }

    requestAnimationFrame(noteDrawing)
    pressed.click()
  })

  await expect
    .poll(
      function isOver() {
        return page.evaluate(function readEnd(themeBefore) {
          const { documentElement } = document
          const isPlaying =
            documentElement.hasAttribute('data-theme-scene') ||
            documentElement.matches(':active-view-transition')
          const theme = documentElement.getAttribute('data-theme')
          const drawings = document.querySelectorAll('[data-scene-drawing]')

          return (
            isPlaying == false && theme != themeBefore && drawings.length == 0
          )
        }, oldTheme)
      },
      { timeout: 15000 },
    )
    .toBe(true)

  return page.evaluate(function readNotes() {
    return {
      fadingLinks: window.fadingLinks,
      drawingStrengths: window.drawingStrengths,
      movingCopies: window.movingCopies,
      hasShownACopy: window.hasShownACopy,
    }
  })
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
    const { page, listLoadedScenes } =
      await openAndWatchScenes('/components/table')

    await expect.poll(listLoadedScenes).toEqual(['skeleton'])

    // Whatever else the page wants is there now.
    await page.waitForLoadState('networkidle')

    expect(listLoadedScenes()).toEqual(['skeleton'])
  }, 30000)

  test('the page of the theme button loads every scene', async function loadsAll() {
    const { listLoadedScenes } = await openAndWatchScenes(
      '/components/theme-toggle',
    )

    await expect.poll(listLoadedScenes).toEqual(SCENE_NAMES)
  }, 30000)

  test.each(['screw', 'circle'])(
    'the new page comes in its own colors, not in fading old ones, with %s',
    async function comesInItsColors(name) {
      const { fadingLinks } = await watchScene(name)

      expect(fadingLinks).toEqual([])
    },
    30000,
  )

  // The zip needs a copy for the second half of each page.
  test('a copy of the page looks like the page, and nothing in it starts again', async function copiesStandStill() {
    const { hasShownACopy, movingCopies } = await watchScene('zip')

    expect(hasShownACopy).toBe(true)
    expect(movingCopies).toEqual([])
  }, 30000)

  test('a pressed box trades its small button for the large one softly', async function tradesSoftly() {
    const { drawingStrengths } = await watchScene('screw')

    expect(Math.max(...drawingStrengths)).toBe(1)
    expect(drawingStrengths.at(0)).toBeLessThan(0.5)
    expect(drawingStrengths.at(-1)).toBeLessThan(0.5)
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
