import { type RefObject, useLayoutEffect, useRef, useState } from 'react'
import type { AppDesign } from '../design/design'
import { useAppDesign } from '../design/design-provider'
import type { Point } from './spread-outlines'
import {
  type PagePainter,
  type PaintedPage,
  type PaintedPages,
  placePieces,
  type ScenePicture,
  type SceneScreen,
} from './theme-scene'
import {
  describePiece,
  HIDDEN_PAGE,
  pickBackdrop,
  pickSceneColors,
  writeSceneMarkup,
} from './theme-scene-looks'
import type {
  OpenPagesRequest,
  SceneFrame,
  ScenePlayer,
  ThemeOfScene,
} from './theme-scene-player'
import type { SceneStageSettings, SceneTheatre } from './theme-scene-stage'
import type { PageLook } from './theme-spread-looks'

interface PageMovement {
  skipTransition: () => void
  ready: Promise<void>
  finished: Promise<void>
}

interface PageInMotion {
  finished: Promise<unknown>
  cancel: () => void
  pause: () => void
  effect: { setKeyframes: (looks: PageLook[]) => void }
}

interface PointerPress {
  clientX: number
  clientY: number
  pointerType: string
  target: unknown
}

type PointerListener = (event: PointerPress) => void

interface PageElement {
  // Only a canvas has a size of its own.
  width?: number
  height?: number
  id: string
  innerHTML: string
  localName: string
  nodeType: number
  children: Iterable<PageElement>
  // Its texts too, which only have a type and can be copied.
  childNodes: Iterable<PageElement>
  scrollTop: number
  cloneNode: (isWhole: boolean) => PageElement
  setAttribute: (name: string, setting: string) => void
  removeAttribute: (name: string) => void
  style: Record<string, string> & {
    setProperty: (name: string, setting: string) => void
  }
  append: (...children: PageElement[]) => void
  remove: () => void
  contains: (other: unknown) => boolean
  matches: (selector: string) => boolean
  getBoundingClientRect: () => {
    left: number
    top: number
    width: number
    height: number
  }
  addEventListener: (name: string, listener: PointerListener) => void
  removeEventListener: (name: string, listener: PointerListener) => void
  animate: (looks: PageLook[], movement: object) => PageInMotion
}

declare const document: {
  body: PageElement
  documentElement: PageElement
  createElement: (name: string) => PageElement
  startViewTransition?: (showNewTheme: () => Promise<void>) => PageMovement
}

declare const window: {
  innerWidth: number
  innerHeight: number
  devicePixelRatio: number
  scrollY: number
  matchMedia: (question: string) => { matches: boolean }
  addEventListener: (name: string, listener: PointerListener) => void
  removeEventListener: (name: string, listener: PointerListener) => void
}

declare function getComputedStyle(
  element: object,
  pseudoElement?: string,
): { display: string; width: string; height: string }

interface ScrolledPart {
  copiedPart: PageElement
  scrollTop: number
}

interface OpenPages {
  oldPage: PageInMotion
  newPage: PageInMotion
  copies: { old: PageElement[]; new: PageElement[] }
  addressBar: number
  movement: PageMovement
}

// From the press until both pictures are there.
interface Opening {
  isCancelled: boolean
  answer: Promise<boolean> | null
}

// The browser already has a picture of both pages while it changes one into the
// other. The scene holds that change still and moves the pictures itself.
export function useSceneTheatre(settings: SceneStageSettings): SceneTheatre {
  const appDesign = useAppDesign()
  const latest = useRef({ settings, appDesign })

  useLayoutEffect(function rememberSettings() {
    latest.current = { settings, appDesign }
  })

  // eslint-disable-next-line react-hooks/refs -- only read while a scene plays
  const [theatre] = useState(function buildTheatre() {
    return createTheatre(latest)
  })

  return theatre
}

export function createTheatre(
  latest: RefObject<{ settings: SceneStageSettings; appDesign: AppDesign }>,
): SceneTheatre {
  let layer: PageElement | null = null
  let copyLayer: PageElement | null = null
  let paintedCanvas: PageElement | null = null
  let drawing: PageElement | null = null
  let ropeHandle: PageElement | null = null
  let stillColors: PageElement | null = null
  let openPages: OpenPages | null = null
  let paintedPages: PaintedPages = NO_PAINTINGS
  let looseParts: SceneScreen['looseParts']
  let pagePainter: PagePainter | undefined
  let opening: Opening | null = null
  // Only while a rope shows a theme that the app hasn't saved.
  let themeBeforeRope: ThemeOfScene | null = null
  let player: ScenePlayer | null = null
  let latestRopeEnd: Point | null = null

  function readButton(): PageElement | null {
    // On the web a view of React Native is an element of the page.
    return latest.current.settings.buttonRef.current as PageElement | null
  }

  function measure(): SceneScreen | null {
    const button = readButton()

    if (button == null) {
      return null
    }

    const { left, top, width, height } = button.getBoundingClientRect()

    return {
      width: window.innerWidth,
      height: window.innerHeight,
      button: { x: left + width / 2, y: top + height / 2 },
      hasPagePixels: paintedPages.old != null && paintedPages.new != null,
      looseParts,
    }
  }

  function open() {
    if (layer != null) {
      return
    }

    layer = document.createElement('div')
    copyLayer = document.createElement('div')
    paintedCanvas = document.createElement('canvas')
    drawing = document.createElement('div')
    ropeHandle = document.createElement('div')

    const pageStyle = document.createElement('style')

    pageStyle.innerHTML = STYLE_OF_STILL_PAGES
    Object.assign(layer.style, LAYER_LOOK)
    Object.assign(ropeHandle.style, HANDLE_LOOK)
    layer.id = 'theme-scene'
    layer.setAttribute('aria-hidden', 'true')
    drawing.setAttribute('data-scene-drawing', '')
    Object.assign(copyLayer.style, WHOLE_LAYER_LOOK, { isolation: 'isolate' })
    Object.assign(paintedCanvas.style, WHOLE_LAYER_LOOK, { display: 'none' })
    Object.assign(drawing.style, WHOLE_LAYER_LOOK)
    layer.append(pageStyle, copyLayer, paintedCanvas, drawing, ropeHandle)
    connectRope(ropeHandle)
    document.body.append(layer)

    if (isButtonDrawnByPage()) {
      drawing.animate([{ opacity: 0 }, { opacity: 1 }], BUTTON_TRADE)
    }
  }

  // The theme button leaves its place to the scene. Anything else that starts a
  // scene keeps its own picture there, and the two have to trade places softly.
  function isButtonDrawnByPage() {
    return readButton()?.getBoundingClientRect().width == 0
  }

  function close() {
    cancelOpening()
    leavePages()

    if (layer != null && drawing != null && isButtonDrawnByPage()) {
      fadeAway(layer, drawing)
    } else {
      layer?.remove()
    }

    layer = null
    copyLayer = null
    paintedCanvas = null
    drawing = null
    ropeHandle = null
  }

  function show(frame: SceneFrame) {
    const { screen, picture, isGettingDark, isPlaying, ropeEnd } = frame

    open()

    if (drawing == null) {
      return
    }

    // Small scenes on the page read this and stand still, so that both pictures
    // of the page look the same.
    if (isPlaying) {
      document.documentElement.setAttribute(PLAYING_MARK, '')
    }

    const { width, height } = screen
    const { light, dark } = latest.current.appDesign

    const markup = writeSceneMarkup({
      name: 'theme-scene',
      picture,
      width,
      height,
      isGettingDark,
      colors: { light: pickSceneColors(light), dark: pickSceneColors(dark) },
      hasBothPages: openPages != null,
    })

    drawing.innerHTML = `<svg aria-hidden="true" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" fill="none" style="display:block">${markup}</svg>`
    latestRopeEnd = ropeEnd
    placeRopeHandle(ropeEnd)

    if (openPages == null) {
      return
    }

    showPieces(picture, width, openPages)
    paintPicture(frame)
  }

  function paintPicture({ picture, screen }: SceneFrame) {
    const hasPaintedPieces = picture.squares != null || picture.tiles != null

    if (paintedCanvas == null || pagePainter == null) {
      return
    }

    if (hasPaintedPieces == false) {
      hidePainting()

      return
    }

    const sharpness = readSharpness(pagePainter)
    const width = Math.round(screen.width * sharpness)
    const height = Math.round(screen.height * sharpness)

    // A new size also empties a canvas, so it's only set when it changed.
    if (paintedCanvas.width != width || paintedCanvas.height != height) {
      Object.assign(paintedCanvas, { width, height })
    }

    // In pixels, because a scroll bar makes the layer narrower than the window.
    Object.assign(paintedCanvas.style, {
      display: 'block',
      width: `${screen.width}px`,
      height: `${screen.height}px`,
      opacity: `${picture.tileStrength ?? 1}`,
    })
    pagePainter.drawPicture(paintedCanvas, picture, paintedPages)
  }

  function hidePainting() {
    if (paintedCanvas != null) {
      paintedCanvas.style['display'] = 'none'
    }
  }

  function readPixels(theme: ThemeOfScene): PaintedPage | null {
    if (pagePainter == null) {
      return null
    }

    try {
      return pagePainter.readPage({
        parts: listPageParts(),
        width: window.innerWidth,
        height: window.innerHeight,
        background: latest.current.appDesign[theme].background,
        sharpness: readSharpness(pagePainter),
      })
    } catch (error) {
      // The scene goes on with plain squares, and the theme still changes.
      console.error({ error })

      return null
    }
  }

  function takePagesApart(): SceneScreen['looseParts'] {
    const { old: oldPage, new: newPage } = paintedPages

    if (pagePainter?.listLooseParts == null) {
      return
    }

    if (oldPage == null || newPage == null) {
      return
    }

    return {
      old: pagePainter.listLooseParts(oldPage),
      new: pagePainter.listLooseParts(newPage),
    }
  }

  function listPageParts() {
    return [...document.body.children].filter(function isPartOfPage(part) {
      return part != layer && part.localName != 'script'
    })
  }

  // The browser has one picture of each page. Further copies are copies of the
  // page itself, and they lie above both pictures.
  function showPieces(
    picture: ScenePicture,
    width: number,
    { addressBar, newPage, oldPage, copies }: OpenPages,
  ) {
    const placedPieces = placePieces(picture.pieces)
    const pages = { old: oldPage, new: newPage }

    document.documentElement.style.setProperty(
      BACKDROP,
      pickBackdrop(picture, latest.current.appDesign) ?? 'transparent',
    )

    for (const page of ['old', 'new'] as const) {
      const ownPieces = placedPieces.filter(function isOfThisPage({ piece }) {
        return piece.page == page
      })

      function describeCopy(copy: number, copyAddressBar: number) {
        const placed = ownPieces[copy]

        if (placed == null) {
          return HIDDEN_PAGE
        }

        return describePiece(placed.piece, {
          width,
          addressBar: copyAddressBar,
          place: placed.place,
        })
      }

      const look = describeCopy(0, addressBar)

      pages[page].effect.setKeyframes([look, look])

      for (const [place, furtherPage] of copies[page].entries()) {
        Object.assign(furtherPage.style, describeCopy(place + 1, 0))
      }
    }
  }

  function copyPage(theme: ThemeOfScene): PageElement {
    const holder = document.createElement('div')
    const screen = document.createElement('div')
    const scroller = document.createElement('div')

    const scrolledParts: ScrolledPart[] = []

    const copiedParts = listPageParts().map(function copyPart(part) {
      return copySeenPart(part, scrolledParts)
    })

    holder.setAttribute('data-theme-scope', theme)
    holder.setAttribute('data-theme-scene-copy', '')
    holder.setAttribute('inert', '')
    Object.assign(holder.style, COPY_LOOK, HIDDEN_PAGE)
    Object.assign(screen.style, COPY_SCREEN_LOOK)
    Object.assign(scroller.style, COPY_SCROLLER_LOOK, {
      background: latest.current.appDesign[theme].background,
    })
    scroller.append(...copiedParts)
    screen.append(scroller)
    holder.append(screen)
    copyLayer?.append(holder)
    scroller.scrollTop = window.scrollY

    for (const { copiedPart, scrollTop } of scrolledParts) {
      copiedPart.scrollTop = scrollTop
    }

    return holder
  }

  function placeRopeHandle(ropeEnd: Point | null) {
    if (ropeHandle == null) {
      return
    }

    if (ropeEnd == null) {
      ropeHandle.style['display'] = 'none'

      return
    }

    ropeHandle.style['display'] = 'block'
    ropeHandle.style['left'] = `${ropeEnd.x - HANDLE_WIDTH / 2}px`
    ropeHandle.style['height'] = `${Math.max(ropeEnd.y + 34, 0)}px`
  }

  function openBothPages(request: OpenPagesRequest): Promise<boolean> {
    const ownOpening: Opening = { isCancelled: false, answer: null }

    opening = ownOpening
    pagePainter = request.pagePainter
    themeBeforeRope = null

    if (request.isOnlyShown) {
      themeBeforeRope = latest.current.settings.readAppTheme()
    }

    ownOpening.answer = takeBothPictures(request, ownOpening)

    return ownOpening.answer
  }

  // The page may be left at any await in here. After that nothing may start.
  async function takeBothPictures(
    { newTheme, furtherCopies, isOnlyShown }: OpenPagesRequest,
    ownOpening: Opening,
  ): Promise<boolean> {
    const { changeAppTheme, readAppTheme } = latest.current.settings
    const oldTheme = readAppTheme()

    open()

    // The first steps of the figure reach the screen before the work starts.
    await waitForNextFrame()

    if (ownOpening.isCancelled) {
      return false
    }

    const copies: OpenPages['copies'] = { old: [], new: [] }

    copies.old = makeCopies(furtherCopies.old, function copyOldPage() {
      return copyPage(oldTheme)
    })
    paintedPages = { old: readPixels(oldTheme), new: null }

    const movement = document.startViewTransition?.(
      async function showNewTheme() {
        if (ownOpening.isCancelled) {
          return
        }

        stopFadingColors()
        await changeAppTheme(newTheme, isOnlyShown)

        if (ownOpening.isCancelled) {
          return
        }

        copies.new = makeCopies(furtherCopies.new, function copyNewPage() {
          return copyPage(newTheme)
        })
        paintedPages = { ...paintedPages, new: readPixels(newTheme) }
        looseParts = takePagesApart()
      },
    )

    if (movement == null) {
      return false
    }

    movement.finished.then(forgetPages, forgetPages)

    try {
      await movement.ready
    } catch {
      // A page in the background changes without any movement.
      return false
    }

    if (ownOpening.isCancelled) {
      movement.skipTransition()

      return false
    }

    const pictureHeight = Number.parseFloat(
      getComputedStyle(document.documentElement, NEW_PAGE).height,
    )

    openPages = {
      movement,
      copies,
      newPage: holdPage(NEW_PAGE, HIDDEN_PAGE),
      oldPage: holdPage(OLD_PAGE, { opacity: 1 }),
      addressBar: Math.max((pictureHeight || 0) - window.innerHeight, 0),
    }

    return true

    function forgetPages() {
      if (openPages?.movement == movement) {
        leavePages()
        player?.endAtOnce()
      }
    }
  }

  // Links that fade their colors would bring the old ones into the new page.
  function stopFadingColors() {
    stillColors = document.createElement('style')
    stillColors.innerHTML = '* { transition: none !important; }'
    layer?.append(stillColors)
  }

  function letColorsFade() {
    if (stillColors == null) {
      return
    }

    // The browser notices the last colors first, so it doesn't fade them now.
    document.documentElement.getBoundingClientRect()
    stillColors.remove()
    stillColors = null
  }

  function leavePages() {
    const lastPages = openPages

    openPages = null
    paintedPages = NO_PAINTINGS
    looseParts = undefined
    document.documentElement.removeAttribute(PLAYING_MARK)
    lastPages?.newPage.cancel()
    lastPages?.oldPage.cancel()
    hidePainting()
    letColorsFade()

    if (copyLayer != null) {
      copyLayer.innerHTML = ''
    }
  }

  async function closePages(theme: ThemeOfScene) {
    const lastMovement = openPages?.movement

    if (openPages == null) {
      cancelOpening()
      await opening?.answer
    }

    await leaveTheme(theme)
    leavePages()
    await lastMovement?.finished
  }

  function clear(theme: ThemeOfScene) {
    leaveTheme(theme)
    openPages?.movement.skipTransition()
    close()
  }

  // A theme the rope only showed is saved now, or it was never there.
  async function leaveTheme(theme: ThemeOfScene) {
    const { changeAppTheme, readAppTheme } = latest.current.settings
    const isBackFromRope = themeBeforeRope == theme
    const isStillUnsaved = themeBeforeRope != null && isBackFromRope == false

    themeBeforeRope = null

    if (readAppTheme() != theme || isStillUnsaved) {
      await changeAppTheme(theme, isBackFromRope)
    }
  }

  function cancelOpening() {
    if (opening != null) {
      opening.isCancelled = true
    }
  }

  function connect(newPlayer: ScenePlayer, wakeUp: () => void) {
    const button = readButton()
    let leaving: ReturnType<typeof setTimeout> | undefined
    let pressStart: Point | null = null
    let isPulling = false

    player = newPlayer
    button?.addEventListener('pointerenter', startPointing)
    button?.addEventListener('pointerleave', stopPointing)
    button?.addEventListener('pointerdown', takeHold)
    window.addEventListener('pointermove', followPointer)
    window.addEventListener('pointerup', letGo)
    window.addEventListener('pointercancel', letGo)

    if (button != null) {
      button.style['touchAction'] = 'none'
    }

    ropeListeners = { startPointing, stopPointing, takeHold }

    // The scene comes later than the button, and a mouse that is there already
    // never enters it again.
    if (isMouseOn(button)) {
      newPlayer.pointAt(true)
      wakeUp()
    }

    return function disconnect() {
      clearTimeout(leaving)
      button?.removeEventListener('pointerenter', startPointing)
      button?.removeEventListener('pointerleave', stopPointing)
      button?.removeEventListener('pointerdown', takeHold)
      window.removeEventListener('pointermove', followPointer)
      window.removeEventListener('pointerup', letGo)
      window.removeEventListener('pointercancel', letGo)
      ropeListeners = null
      player = null
      close()
    }

    function startPointing({ pointerType }: PointerPress) {
      clearTimeout(leaving)

      if (pointerType == 'mouse') {
        newPlayer.pointAt(true)
        wakeUp()
      }
    }

    // The way from the button to the rope takes a moment.
    function stopPointing() {
      clearTimeout(leaving)
      leaving = setTimeout(function duckBack() {
        newPlayer.pointAt(false)
      }, WAY_TO_ROPE_MILLISECONDS)
    }

    function takeHold({ clientX, clientY }: PointerPress) {
      clearTimeout(leaving)
      pressStart = { x: clientX, y: clientY }
      isPulling = false
      newPlayer.pointAt(true)
      wakeUp()
    }

    function followPointer({ clientX, clientY }: PointerPress) {
      const place = { x: clientX, y: clientY }

      newPlayer.lookAt(place)

      if (pressStart == null) {
        return
      }

      if (place.y - pressStart.y > SHORTEST_PULL && latestRopeEnd != null) {
        isPulling = true
      }

      if (isPulling) {
        newPlayer.pull(place)
        wakeUp()
      }
    }

    function letGo(event: PointerPress) {
      const wasPressed = pressStart != null

      pressStart = null

      if (event.pointerType != 'mouse') {
        newPlayer.pointAt(false)
      }

      if (isPulling) {
        isPulling = false
        newPlayer.letGo()

        return
      }

      // While both pages are pictures, the browser gives presses to the page.
      if (wasPressed == false && openPages != null && isOnButton(event)) {
        newPlayer.press()
      }
    }

    function isOnButton({ clientX, clientY, target }: PointerPress) {
      const area = readButton()?.getBoundingClientRect()

      if (area == null || readButton()?.contains(target)) {
        return false
      }

      const isBeside = clientX < area.left || clientX > area.left + area.width
      const isAbove = clientY < area.top || clientY > area.top + area.height

      return isBeside == false && isAbove == false
    }
  }

  let ropeListeners: {
    startPointing: PointerListener
    stopPointing: PointerListener
    takeHold: PointerListener
  } | null = null

  function connectRope(handle: PageElement) {
    handle.addEventListener('pointerenter', function pointAtRope(event) {
      ropeListeners?.startPointing(event)
    })
    handle.addEventListener('pointerleave', function leaveRope(event) {
      ropeListeners?.stopPointing(event)
    })
    handle.addEventListener('pointerdown', function takeRope(event) {
      ropeListeners?.takeHold(event)
    })
  }

  return {
    isSecondPage: false,
    measure,
    show,
    open,
    close,
    connect,
    clear,
    closePages,
    openPages: openBothPages,

    readAppTheme() {
      return latest.current.settings.readAppTheme()
    },
  }
}

// A browser sorts every part of a copy in every picture. So a part outside the
// window is copied as an empty box of the same size, which is five times faster.
function copySeenPart(
  part: PageElement,
  scrolledParts: ScrolledPart[],
): PageElement {
  if (part.localName == 'svg') {
    return part.cloneNode(true)
  }

  const copiedPart = part.cloneNode(false)

  if (isOutsideWindow(part)) {
    const { display, width, height } = getComputedStyle(part)

    if (SIZED_DISPLAYS.includes(display)) {
      Object.assign(copiedPart.style, { width, height, flex: 'none' })

      return copiedPart
    }
  }

  for (const child of part.childNodes) {
    if (child.nodeType == ELEMENT_NODE) {
      copiedPart.append(copySeenPart(child, scrolledParts))
    } else {
      copiedPart.append(child.cloneNode(true))
    }
  }

  if (part.scrollTop > 0) {
    scrolledParts.push({ copiedPart, scrollTop: part.scrollTop })
  }

  return copiedPart
}

function isOutsideWindow(part: PageElement) {
  const { left, top, width, height } = part.getBoundingClientRect()

  // Parts without a size can still have children that are seen.
  if (width == 0 || height == 0) {
    return false
  }

  const isBeside = left >= window.innerWidth || left + width <= 0
  const isAboveOrBelow = top >= window.innerHeight || top + height <= 0

  return isBeside || isAboveOrBelow
}

// After a tap a phone also says that its finger still hovers.
function isMouseOn(button: PageElement | null) {
  if (button == null || button.matches(':hover') == false) {
    return false
  }

  return window.matchMedia('(hover: hover)').matches
}

function waitForNextFrame() {
  return new Promise(function askForFrame(resolve) {
    requestAnimationFrame(resolve)
  })
}

function makeCopies(count: number, copyPage: () => PageElement) {
  return [...Array(count).keys()].map(copyPage)
}

async function fadeAway(layer: PageElement, drawing: PageElement) {
  // The next scene may start before this one is gone.
  layer.removeAttribute('id')
  Object.assign(layer.style, { viewTransitionName: 'none' })

  const fading = drawing.animate([{ opacity: 1 }, { opacity: 0 }], BUTTON_TRADE)

  await fading.finished
  layer.remove()
}

// Held still, it keeps both pictures as long as the scene needs them.
function holdPage(page: string, look: PageLook): PageInMotion {
  const held = document.documentElement.animate([look, look], {
    duration: 1000,
    fill: 'both',
    pseudoElement: page,
  })

  held.pause()

  return held
}

// A phone may have three pixels in a row for each one of the page. Nobody sees
// the third one while everything moves.
function readSharpness({ isSharp }: PagePainter): number {
  if (isSharp) {
    return Math.min(window.devicePixelRatio, 2)
  }

  return 1
}

const NO_PAINTINGS = { old: null, new: null }

const ELEMENT_NODE = 1

// Only these keep the width and height they are given.
const SIZED_DISPLAYS = ['block', 'flex', 'grid']

const NEW_PAGE = '::view-transition-new(root)'
const OLD_PAGE = '::view-transition-old(root)'
const BACKDROP = '--theme-scene-backdrop'
const PLAYING_MARK = 'data-theme-scene'

// Over before the first large thing comes in, which would be seen through.
const BUTTON_TRADE = { duration: 90, fill: 'both' }

const SHORTEST_PULL = 8
const WAY_TO_ROPE_MILLISECONDS = 260
const HANDLE_WIDTH = 44

// The drawing is a picture of its own above both pages, and it stays alive.
const STYLE_OF_STILL_PAGES = `
  ::view-transition-group(root), ::view-transition-image-pair(root),
  ::view-transition-group(theme-scene), ::view-transition-new(theme-scene),
  ::view-transition-new(root), ::view-transition-old(root) {
    animation: none;
    mix-blend-mode: normal;
  }

  ::view-transition-old(theme-scene) { display: none; }

  ::view-transition { background: var(${BACKDROP}, transparent); }

  /* Two parts with one name would stop the page transition. A copied part would
     also start its animation again, so it begins long after the end instead. */
  [data-theme-scene-copy] * {
    view-transition-name: none !important;
    animation-delay: -9999s !important;
    animation-play-state: paused !important;
    transition: none !important;
  }
`

const WHOLE_LAYER_LOOK = { position: 'absolute', inset: '0' }

const COPY_LOOK = { ...WHOLE_LAYER_LOOK, width: '100vw', height: '100vh' }

// Moved by nothing, but parts that stick to the window now stick to this.
const COPY_SCREEN_LOOK = {
  ...WHOLE_LAYER_LOOK,
  overflow: 'hidden',
  transform: 'translateZ(0)',
}

const COPY_SCROLLER_LOOK = {
  ...WHOLE_LAYER_LOOK,
  overflow: 'auto',
  scrollbarWidth: 'none',
}

const LAYER_LOOK = {
  position: 'fixed',
  inset: '0',
  zIndex: '2147483647',
  overflow: 'hidden',
  pointerEvents: 'none',
  viewTransitionName: 'theme-scene',
}

const HANDLE_LOOK = {
  position: 'absolute',
  top: '0',
  width: `${HANDLE_WIDTH}px`,
  display: 'none',
  cursor: 'grab',
  touchAction: 'none',
  pointerEvents: 'auto',
}
