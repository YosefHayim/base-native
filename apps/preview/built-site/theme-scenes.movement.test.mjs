import { afterAll, beforeAll, describe, expect, test } from 'vitest'

import { openBuiltSite } from './open-built-site.mjs'

let site

async function openSite() {
  site = await openBuiltSite()
}

async function closeSite() {
  await site.close()
}

// Presses a box and notes, picture by picture, what a visitor could see.
async function watchScene(sceneName) {
  const page = await site.browser.newPage()

  await page.goto(`${site.address}/components/theme-toggle`)

  // Inside the drawn phones a scene only plays on their screens.
  const webButton = page.getByRole('button', { name: 'Web', exact: true })

  // The second one copies the name.
  const box = page.locator(`[role=button][aria-label$=" ${sceneName}"]`).first()

  // A press before the page has woken up does nothing, so it is pressed again.
  await expect
    .poll(
      async function showsTheBox() {
        await webButton.click()

        return box.isVisible()
      },
      { timeout: 15000 },
    )
    .toBe(true)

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

function describeSceneMovements() {
  beforeAll(openSite)
  afterAll(closeSite)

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
}

describe('how a scene of the theme button moves', describeSceneMovements)
