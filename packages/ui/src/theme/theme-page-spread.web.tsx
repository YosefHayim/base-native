import type { PageSpread } from './theme-page-spread'
import {
  describeNewPage,
  describeOldPage,
  type PageLook,
} from './theme-spread-looks'
import { drawThemeSpread, type SpreadScreen } from './theme-spreads'

interface PageMovement {
  ready: Promise<void>
  finished: Promise<void>
}

interface LookMovement {
  duration: number
  fill: 'both'
  pseudoElement: string
}

interface PictureInMotion {
  cancel: () => void
}

declare const document: {
  documentElement: {
    animate: (looks: PageLook[], movement: LookMovement) => PictureInMotion
  }
  startViewTransition?: (showNewTheme: () => Promise<void>) => PageMovement
}

declare const window: { innerWidth: number; innerHeight: number }

declare function getComputedStyle(
  element: object,
  pseudoElement: string,
): { height: string }

export function canSpreadOverPage(): boolean {
  return document.startViewTransition != null
}

export function spreadOverPage({
  milliseconds,
  spread,
  start,
  showNewTheme,
  onEnd,
}: PageSpread) {
  const movement = document.startViewTransition?.(showNewTheme)
  let picturesInMotion: PictureInMotion[] = []

  function moveNewPage() {
    const screen = readPictureScreen(start)
    const moments = listMoments(milliseconds)

    const pictures = moments.map(function drawMoment(progress) {
      return drawThemeSpread(spread, { ...screen, progress })
    })

    picturesInMotion = [
      movePicture(NEW_PAGE, milliseconds, pictures.map(describeNewPage)),
      movePicture(OLD_PAGE, milliseconds, pictures.map(describeOldPage)),
    ]
  }

  // A movement that stays behind would also shape the pictures of the next one.
  function clearPage() {
    for (const picture of picturesInMotion) {
      picture.cancel()
    }

    onEnd()
  }

  movement?.ready.then(moveNewPage, leaveAtNewTheme)
  movement?.finished.then(clearPage, clearPage)
}

function movePicture(page: string, duration: number, looks: PageLook[]) {
  return document.documentElement.animate(looks, {
    duration,
    fill: 'both',
    pseudoElement: page,
  })
}

// On a phone the browser's picture also covers the place behind its address bar,
// so there it is higher than the window and starts above it.
function readPictureScreen(start: PageSpread['start']): SpreadScreen {
  const picture = getComputedStyle(document.documentElement, NEW_PAGE)
  const height = Number.parseFloat(picture.height) || window.innerHeight
  const addressBar = height - window.innerHeight

  return {
    ...start,
    width: window.innerWidth,
    height,
    buttonY: start.buttonY + addressBar,
  }
}

function listMoments(milliseconds: number): number[] {
  const count = Math.max(Math.round(milliseconds / MOMENT_MILLISECONDS), 2)

  return [...Array(count + 1).keys()].map(function toProgress(moment) {
    return moment / count
  })
}

// A newer press, or a page in the background, ends the movement early. The new
// theme is there all the same.
function leaveAtNewTheme() {}

const NEW_PAGE = '::view-transition-new(root)'
const OLD_PAGE = '::view-transition-old(root)'

// The browser moves smoothly from one moment to the next.
const MOMENT_MILLISECONDS = 24
