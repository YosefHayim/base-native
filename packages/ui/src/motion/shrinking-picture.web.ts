import { readFrameSeconds } from '../hooks/use-moving-pose'
import {
  type GrowingPose,
  isPictureGone,
  moveGrowth,
  readPanelPicture,
  type ShapeFrame,
} from './growing-shape'

interface PageElement {
  parentElement: PageElement | null
  isConnected: boolean
  scrollTop: number
  style: Record<string, string>
  append: (child: PageElement) => void
  cloneNode: (isWithChildren: boolean) => PageElement
  getAttribute: (name: string) => string | null
  querySelectorAll: (selector: string) => Iterable<PageElement>
  remove: () => void
  setAttribute: (name: string, value: string) => void
}

interface PlateLook {
  backgroundColor: string
  borderColor: string
  borderRadius: string
  borderStyle: string
  borderWidth: string
  boxShadow: string
  direction: string
}

declare const document: {
  body: PageElement
  createElement: (name: 'div') => PageElement
}
declare function getComputedStyle(element: PageElement): PlateLook

interface ClosedPanel {
  panel: PageElement | null
  isGrown: boolean
  from: ShapeFrame
  to: ShapeFrame
  pose: GrowingPose
}

// Only one panel closes at a time, and the next one to open takes its place.
const shown: { picture: PageElement | null } = { picture: null }

export function clearShrinkingPicture() {
  shown.picture?.remove()
  shown.picture = null
}

// The panel itself is already gone, with its focus and its words for a screen
// reader. What shrinks is a dead copy that nothing can press or read.
export function shrinkPicture({ panel, isGrown, from, to, pose }: ClosedPanel) {
  const plateOfPanel = findPlate(panel, isGrown)

  if (panel == null || plateOfPanel == null) {
    return
  }

  clearShrinkingPicture()

  const plateLook = getComputedStyle(plateOfPanel)
  const borderWidth = Number.parseFloat(plateLook.borderWidth)
  const plate = createPlate(plateLook)
  const words = copyWords(panel, to)

  removeTabStops(words)
  plate.append(words)
  document.body.append(plate)
  copyScrollPlaces(panel, words)
  shown.picture = plate

  let shownPose = pose
  let lastFrameTime: number | null = null

  function drawPicture() {
    const { plateFrame, plateShare, wordsPlace, wordsShare } = readPanelPicture(
      { from, to, pose: shownPose, borderWidth },
    )

    Object.assign(plate.style, {
      left: `${plateFrame.left}px`,
      top: `${plateFrame.top}px`,
      width: `${plateFrame.width}px`,
      height: `${plateFrame.height}px`,
      opacity: String(plateShare),
    })
    Object.assign(words.style, {
      left: `${wordsPlace.left}px`,
      top: `${wordsPlace.top}px`,
      opacity: String(wordsShare),
    })
  }

  function shrinkALittle(frameTime: number) {
    if (shown.picture != plate) {
      return
    }

    // The panel is still there when React only starts its effects again.
    if (isPictureGone(shownPose) || panel?.isConnected) {
      clearShrinkingPicture()
      return
    }

    const seconds = readFrameSeconds(lastFrameTime, frameTime)

    lastFrameTime = frameTime
    shownPose = moveGrowth({
      pose: shownPose,
      goal: 0,
      strength: 'calm',
      seconds,
    })
    drawPicture()
    requestAnimationFrame(shrinkALittle)
  }

  drawPicture()
  requestAnimationFrame(shrinkALittle)
}

// While it grows, the plate around the panel carries its color and its edge.
function findPlate(panel: PageElement | null, isGrown: boolean) {
  if (panel == null || isGrown) {
    return panel
  }

  return panel.parentElement
}

function createPlate(look: PlateLook) {
  const plate = document.createElement('div')

  plate.setAttribute('aria-hidden', 'true')
  plate.setAttribute('inert', '')
  Object.assign(plate.style, {
    position: 'fixed',
    zIndex: ABOVE_THE_PAGE,
    boxSizing: 'border-box',
    overflow: 'hidden',
    pointerEvents: 'none',
    backgroundColor: look.backgroundColor,
    borderColor: look.borderColor,
    borderRadius: look.borderRadius,
    borderStyle: look.borderStyle,
    borderWidth: look.borderWidth,
    boxShadow: look.boxShadow,
    direction: look.direction,
  })

  return plate
}

// Where React Native Web puts the windows it opens.
const ABOVE_THE_PAGE = '9999'

function copyWords(panel: PageElement, { width, height }: ShapeFrame) {
  const words = panel.cloneNode(true)

  Object.assign(words.style, {
    position: 'absolute',
    margin: '0',
    inset: 'auto',
    transform: 'none',
    width: `${width}px`,
    minWidth: '0',
    maxWidth: 'none',
    height: `${height}px`,
    minHeight: '0',
    maxHeight: 'none',
    backgroundColor: 'transparent',
    borderColor: 'transparent',
    boxShadow: 'none',
  })

  return words
}

// Older browsers don't know inert, and Tab would stop at the copied rows.
function removeTabStops(words: PageElement) {
  const tabStops = words.querySelectorAll(
    'a, button, input, textarea, [tabindex]',
  )

  for (const tabStop of tabStops) {
    tabStop.setAttribute('tabindex', '-1')
  }
}

// A copy starts at the top of its lists.
function copyScrollPlaces(panel: PageElement, words: PageElement) {
  const copies = [...words.querySelectorAll('*')]

  for (const [place, part] of [...panel.querySelectorAll('*')].entries()) {
    const copy = copies[place]

    if (copy != null && part.scrollTop > 0) {
      copy.scrollTop = part.scrollTop
    }
  }
}
