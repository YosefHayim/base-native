import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { createDesign } from './design'
import type { ThemeOfScene } from './theme-scene-player'
import { createTheatre } from './theme-scene-stage.web'

const NO_COPIES = { old: 0, new: 0 }

// A browser that takes its pictures only when the test says so.
function openBrowser() {
  const heldPages = new Set<object>()
  let takePictures = doNothing
  let finish = doNothing
  let changePage: () => Promise<void> = async function changeNothing() {}

  function createElement() {
    return {
      style: { setProperty() {} },
      children: [],
      innerHTML: '',
      append() {},
      remove() {},
      setAttribute() {},
      removeAttribute() {},
      addEventListener() {},
      removeEventListener() {},

      animate() {
        const page = {
          pause() {},
          effect: { setKeyframes() {} },

          cancel() {
            heldPages.delete(page)
          },
        }

        heldPages.add(page)

        return page
      },
    }
  }

  vi.stubGlobal('window', { innerWidth: 1280, innerHeight: 800 })
  vi.stubGlobal('getComputedStyle', function readNothing() {
    return { height: '800px' }
  })
  vi.stubGlobal('requestAnimationFrame', function drawSoon(draw: () => void) {
    return setTimeout(draw, 0)
  })
  vi.stubGlobal('document', {
    body: createElement(),
    documentElement: createElement(),
    createElement,

    startViewTransition(showNewTheme: () => Promise<void>) {
      changePage = showNewTheme

      return {
        skipTransition: doNothing,

        ready: new Promise<void>(function waitForPictures(resolve) {
          takePictures = resolve
        }),

        finished: new Promise<void>(function waitForEnd(resolve) {
          finish = resolve
        }),
      }
    },
  })

  return {
    heldPages,

    async takePictures() {
      await changePage()
      takePictures()
      await vi.advanceTimersByTimeAsync(10)
    },

    async finish() {
      finish()
      await vi.advanceTimersByTimeAsync(10)
    },
  }
}

function openTheatre() {
  const app: { theme: ThemeOfScene; savedTheme: ThemeOfScene } = {
    theme: 'light',
    savedTheme: 'light',
  }

  const theatre = createTheatre({
    current: {
      appDesign: createDesign(),
      settings: {
        buttonRef: { current: null },

        readAppTheme() {
          return app.theme
        },

        async changeAppTheme(theme, isOnlyShown) {
          app.theme = theme

          if (isOnlyShown == false) {
            app.savedTheme = theme
          }
        },
      },
    },
  })

  return { app, theatre }
}

beforeEach(function stopTheClock() {
  vi.useFakeTimers()
})

afterEach(function leaveBrowser() {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

test('leaving the page while its pictures are taken leaves nothing standing still', async function leavesFreely() {
  const browser = openBrowser()
  const { app, theatre } = openTheatre()

  const opening = theatre.openPages({
    newTheme: 'dark',
    furtherCopies: NO_COPIES,
    isOnlyShown: false,
  })

  await vi.advanceTimersByTimeAsync(10)
  theatre.close()
  await browser.takePictures()

  expect(await opening).toBe(false)
  expect(browser.heldPages.size).toBe(0)
  expect(app.theme).toBe('light')
})

test('a rope that rolled up before the pictures were taken leaves the old theme', async function rollsUpEarly() {
  const browser = openBrowser()
  const { app, theatre } = openTheatre()

  const opening = theatre.openPages({
    newTheme: 'dark',
    furtherCopies: NO_COPIES,
    isOnlyShown: true,
  })

  await vi.advanceTimersByTimeAsync(10)

  const closing = theatre.closePages('light')

  await browser.takePictures()
  await browser.finish()
  await closing

  expect(await opening).toBe(false)
  expect(browser.heldPages.size).toBe(0)
  expect(app).toEqual({ theme: 'light', savedTheme: 'light' })
})

test.each([
  { end: 'let go far down, it saves the new theme', theme: 'dark' },
  { end: 'rolled up, it saves nothing', theme: 'light' },
] as const)(
  'a pulled rope only shows the new theme. $end',
  async function savesWhenDecided({ theme }) {
    const browser = openBrowser()
    const { app, theatre } = openTheatre()

    const opening = theatre.openPages({
      newTheme: 'dark',
      furtherCopies: NO_COPIES,
      isOnlyShown: true,
    })

    await vi.advanceTimersByTimeAsync(10)
    await browser.takePictures()
    await opening

    expect(app).toEqual({ theme: 'dark', savedTheme: 'light' })

    const closing = theatre.closePages(theme)

    await browser.finish()
    await closing

    expect(app).toEqual({ theme, savedTheme: theme })
  },
)

test('both pages are held until the scene closes them', async function holdsBoth() {
  const browser = openBrowser()
  const { app, theatre } = openTheatre()

  const opening = theatre.openPages({
    newTheme: 'dark',
    furtherCopies: NO_COPIES,
    isOnlyShown: false,
  })

  await vi.advanceTimersByTimeAsync(10)
  await browser.takePictures()

  expect(await opening).toBe(true)
  expect(browser.heldPages.size).toBe(2)

  const closing = theatre.closePages('dark')

  await browser.finish()
  await closing

  expect(browser.heldPages.size).toBe(0)
  expect(app).toEqual({ theme: 'dark', savedTheme: 'dark' })
})

function doNothing() {}
