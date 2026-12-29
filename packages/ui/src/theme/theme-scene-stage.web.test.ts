import type { ViewInstance } from 'react-native'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

import { createDesign } from '../design/design'
import { pixelsScene } from './pixels-scene'
import type { PagePainter, PageTile } from './theme-scene'
import type {
  SceneFrame,
  ScenePlayer,
  ThemeOfScene,
} from './theme-scene-player'
import { createTheatre } from './theme-scene-stage.web'

const NO_COPIES = { old: 0, new: 0 }

// A browser that takes its pictures only when the test says so.
function openBrowser() {
  const heldPages = new Set<object>()
  let takePictures = doNothing
  let finish = doNothing
  let changePage: () => Promise<void> = async function changeNothing() {}

  const canvases: { style: Record<string, unknown> }[] = []

  function createElement(name?: string) {
    const element = {
      style: { setProperty() {} },
      children: [],
      innerHTML: '',
      append() {},
      remove() {},
      setAttribute() {},
      removeAttribute() {},
      addEventListener() {},
      removeEventListener() {},

      getBoundingClientRect() {
        return { left: 0, top: 0, width: 1280, height: 800 }
      },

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

    if (name == 'canvas') {
      canvases.push(element)
    }

    return element
  }

  vi.stubGlobal('window', {
    innerWidth: 1280,
    innerHeight: 800,
    scrollY: 0,
    devicePixelRatio: 1,
  })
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

    readPaintingLook() {
      return canvases.at(-1)?.style
    },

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

function openTheatre(button: ViewInstance | null = null) {
  const app: { theme: ThemeOfScene; savedTheme: ThemeOfScene } = {
    theme: 'light',
    savedTheme: 'light',
  }

  const theatre = createTheatre({
    current: {
      appDesign: createDesign(),
      settings: {
        buttonRef: { current: button },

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

test('a page that cannot be painted still changes its theme', async function playsWithoutPixels() {
  const complaints = vi.spyOn(console, 'error').mockImplementation(doNothing)
  const browser = openBrowser()
  const { app, theatre } = openTheatre()

  // This browser has no canvas at all.
  const opening = theatre.openPages({
    newTheme: 'dark',
    furtherCopies: NO_COPIES,
    isOnlyShown: false,
    pagePainter: pixelsScene.pagePainter,
  })

  await vi.advanceTimersByTimeAsync(10)
  await browser.takePictures()

  expect(await opening).toBe(true)
  expect(app.theme).toBe('dark')
  complaints.mockRestore()
})

const PAINTER: PagePainter = {
  isSharp: false,
  drawPicture: doNothing,

  readPage() {
    return {}
  },
}

function makeFrame(tiles: PageTile[] | undefined): SceneFrame {
  return {
    screen: { width: 1280, height: 800, button: { x: 1200, y: 40 } },
    picture: { pieces: [{ page: 'old' }], art: [], artTransform: null, tiles },
    isGettingDark: true,
    isPlaying: true,
    ropeEnd: null,
  }
}

async function openPaintedPages() {
  const browser = openBrowser()
  const { theatre } = openTheatre()

  const opening = theatre.openPages({
    newTheme: 'dark',
    furtherCopies: NO_COPIES,
    isOnlyShown: false,
    pagePainter: PAINTER,
  })

  await vi.advanceTimersByTimeAsync(10)
  await browser.takePictures()
  await opening
  theatre.show(makeFrame([]))

  return { browser, theatre }
}

test('a painting is as large as the window, also below a scroll bar', async function fillsWindow() {
  const { browser } = await openPaintedPages()

  expect(browser.readPaintingLook()).toMatchObject({
    display: 'block',
    width: '1280px',
    height: '800px',
  })
})

test('a painting goes away once the scene turns back to its first moment', async function hidesOldPainting() {
  const { browser, theatre } = await openPaintedPages()

  theatre.show(makeFrame(undefined))

  expect(browser.readPaintingLook()?.['display']).toBe('none')

  theatre.show(makeFrame([]))

  expect(browser.readPaintingLook()?.['display']).toBe('block')
})

test('no painting stays over the page while the mouse rests on the button', async function leavesNoPainting() {
  const { browser, theatre } = await openPaintedPages()
  const closing = theatre.closePages('light')

  await browser.finish()
  await closing
  theatre.show({ ...makeFrame(undefined), isPlaying: false })

  expect(browser.readPaintingLook()?.['display']).toBe('none')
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

test.each([
  { pointer: 'a mouse resting on it', hasMouse: true, isLookingOut: true },
  { pointer: 'a finger that touched it', hasMouse: false, isLookingOut: false },
])(
  'a scene that arrives late looks out for a mouse only. The button has $pointer',
  function noticesRestingMouse({ hasMouse, isLookingOut }) {
    openBrowser()
    vi.stubGlobal('window', {
      addEventListener: doNothing,

      matchMedia() {
        return { matches: hasMouse }
      },
    })

    const pointedAt: boolean[] = []

    const player: ScenePlayer = {
      press: doNothing,
      lookAt: doNothing,
      pull: doNothing,
      letGo: doNothing,
      endAtOnce: doNothing,
      leave: doNothing,

      moveForward() {
        return false
      },

      readLastTheme() {
        return 'light'
      },

      pointAt(isPointedAt) {
        pointedAt.push(isPointedAt)
      },
    }

    const { theatre } = openTheatre(createButtonUnderPointer())

    theatre.connect(player, doNothing)

    expect(pointedAt.includes(true)).toBe(isLookingOut)
  },
)

function createButtonUnderPointer(): ViewInstance {
  const button: unknown = {
    style: {},
    addEventListener: doNothing,

    // A browser still says so of the last button that a finger touched.
    matches(selector: string) {
      return selector == ':hover'
    },
  }

  return button as ViewInstance
}

function doNothing() {}
