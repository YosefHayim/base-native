import { expect, waitFor } from 'storybook/test'

import { readContrast } from '../../../../packages/ui/src/design/brand-colors'

const TEXT_BOXES = [
  'textarea',
  '[contenteditable=true]',
  'input:not([type])',
  'input[type=text]',
  'input[type=email]',
  'input[type=number]',
  'input[type=password]',
  'input[type=search]',
  'input[type=tel]',
  'input[type=url]',
]
const EVERYTHING_FOR_THE_KEYS = [
  'button',
  'a[href]',
  '[tabindex="0"]',
  // The arrow keys reach these, not Tab.
  '[role=option]',
  '[role^=menuitem]',
  '[role=radio]',
  '[role=tab]',
]

// How many frames around the words can show that somebody types there.
const FRAMES_AROUND_A_FIELD = 5
// Something larger is a part of the page, and it can move for another reason.
const MOST_ROOM_AROUND_A_FIELD = 200

// What the web accessibility rules (WCAG AA) ask of a line that shows a control.
const VISIBLE_LINE_CONTRAST = 3
const COLOR_CHANGE_MILLISECONDS = 250

// Runs after every story: a part never shows the ring of the browser itself, its
// ring is not cut off and can be seen, and a field answers with a mark on the
// shape around its words.
export async function expectOwnFocusMarks() {
  const ringFaults: string[] = []

  for (const part of listShownParts(EVERYTHING_FOR_THE_KEYS)) {
    part.focus({ preventScroll: true })

    if (findRingFaults(part).length > 0) {
      // A color on its way to the next one is no fault.
      await waitForColors()
      ringFaults.push(...findRingFaults(part))
    }

    if (document.activeElement == part && (await staysTheSame(part))) {
      ringFaults.push(`${describePart(part)} shows no focus`)
    }
  }

  expect(ringFaults).toEqual([])

  for (const field of listShownParts(TEXT_BOXES)) {
    await expectMarkAround(field)
  }
}

// Some parts have no ring of their own: a slider marks its thumb.
async function staysTheSame(part: HTMLElement) {
  const { outlineStyle, outlineWidth } = getComputedStyle(part)
  const hasRing = outlineStyle != 'none' && outlineWidth != '0px'

  if (hasRing || part.matches(TEXT_BOXES.join(', '))) {
    return false
  }

  leaveFocusedPart()
  await waitForColors()

  const shapes = [...listFrames(part), ...part.querySelectorAll('*')]
  const looksBefore = shapes.map(describeLook)

  part.focus({ preventScroll: true })
  await waitForColors()

  const looksNow = shapes.map(describeLook)

  return (
    document.activeElement == part && String(looksNow) == String(looksBefore)
  )
}

function waitForColors() {
  return new Promise(function wait(resolve) {
    setTimeout(resolve, COLOR_CHANGE_MILLISECONDS)
  })
}

function findRingFaults(part: HTMLElement) {
  const faults: string[] = []

  // Some parts give the focus on, or go away with it.
  if (document.activeElement != part) {
    return faults
  }

  const { outlineStyle, outlineWidth, outlineColor } = getComputedStyle(part)

  if (outlineStyle == 'auto') {
    faults.push(`${describePart(part)} shows the ring of the browser`)
  }

  if (outlineStyle == 'none' || outlineWidth == '0px') {
    return faults
  }

  if (outlineColor == 'rgba(0, 0, 0, 0)') {
    faults.push(`${describePart(part)} has a ring without a color`)
    return faults
  }

  if (readRingReach(part) <= 0 && isRingCovered(part)) {
    faults.push(`${describePart(part)} has something over its ring`)
  }

  const shownShare = readShownRingShare(part)

  if (shownShare < 0.5) {
    faults.push(
      `${describePart(part)} shows ${Math.round(shownShare * 100)}% of its ring`,
    )
  }

  const ground = findGround(part)

  if (ground != null) {
    const contrast = readContrast(readSolidColor(outlineColor), ground)

    if (contrast < VISIBLE_LINE_CONTRAST) {
      faults.push(
        `${describePart(part)} has a ring of ${contrast.toFixed(2)} on ${ground}`,
      )
    }
  }

  return faults
}

function readRingReach(part: HTMLElement) {
  const { outlineOffset, outlineWidth } = getComputedStyle(part)

  return Number.parseFloat(outlineOffset) + Number.parseFloat(outlineWidth)
}

function readShownRingShare(part: HTMLElement) {
  const cutSides = listCutSides(part)
  const { width, height } = part.getBoundingClientRect()
  let cutLength = 0

  for (const side of cutSides) {
    if (side == 'left' || side == 'right') {
      cutLength += height
    } else {
      cutLength += width
    }
  }

  return 1 - cutLength / (2 * (width + height))
}

// A panel that hides what stands out of it also hides a ring that stands out.
function listCutSides(part: HTMLElement) {
  const reach = readRingReach(part)
  const box = part.getBoundingClientRect()
  const cutSides = new Set<string>()
  let panel = part.parentElement

  while (panel != null && panel != document.body && reach > 0) {
    const edge = panel.getBoundingClientRect()
    const { overflowX, overflowY } = getComputedStyle(panel)

    if (overflowX != 'visible') {
      if (box.left >= edge.left && box.left - reach < edge.left) {
        cutSides.add('left')
      }

      if (box.right <= edge.right && box.right + reach > edge.right) {
        cutSides.add('right')
      }
    }

    if (overflowY != 'visible') {
      if (box.top >= edge.top && box.top - reach < edge.top) {
        cutSides.add('top')
      }

      if (box.bottom <= edge.bottom && box.bottom + reach > edge.bottom) {
        cutSides.add('bottom')
      }
    }

    panel = panel.parentElement
  }

  return [...cutSides]
}

// The solid color under the ring. Nothing is known about a picture or a color
// that lets the page through.
function findGround(part: HTMLElement) {
  let ground: HTMLElement | null = part

  if (Number.parseFloat(getComputedStyle(part).outlineOffset) >= 0) {
    ground = part.parentElement
  }

  while (ground != null) {
    const color = getComputedStyle(ground).backgroundColor

    if (color.startsWith('rgb(')) {
      if (isOnPicture(part, ground)) {
        return null
      }

      return readSolidColor(color)
    }

    if (color != 'rgba(0, 0, 0, 0)') {
      return null
    }

    ground = ground.parentElement
  }

  return null
}

// A drawing with a full rectangle is a picture. Lines alone leave a ring free.
const PICTURES = 'img, video, rect'

// Then the ring lies on the picture, and the color behind it is never seen: a
// photo in the part, or a photo below a clear area that takes the taps.
function isOnPicture(part: HTMLElement, ground: HTMLElement) {
  const pictures = [...ground.querySelectorAll(PICTURES)]

  return pictures.some(function liesUnderThePart(picture) {
    return coversPart(picture, part)
  })
}

function coversPart(element: Element, part: HTMLElement) {
  const box = element.getBoundingClientRect()
  const partBox = part.getBoundingClientRect()

  return (
    box.left <= partBox.left + 1 &&
    box.right >= partBox.right - 1 &&
    box.top <= partBox.top + 1 &&
    box.bottom >= partBox.bottom - 1
  )
}

// A browser draws the ring of a part below everything in it, unless what is
// inside is told to stay behind.
function isRingCovered(part: HTMLElement) {
  const pictures = [...part.querySelectorAll(PICTURES)]
  const plates = [...part.querySelectorAll('div')].filter(isFilled)
  const covers = [...pictures, ...plates].filter(function covers(cover) {
    return coversRingLine(cover, part)
  })

  const layers = [...part.children].filter(function isOverTheRing(layer) {
    const layerPlace = Number.parseInt(getComputedStyle(layer).zIndex, 10)
    const isBehind = layerPlace < 0

    return isBehind == false
  })

  return layers.some(function holdsACover(layer) {
    return covers.some(function isInLayer(cover) {
      return layer.contains(cover)
    })
  })
}

function isFilled(plate: HTMLElement) {
  const { backgroundColor, backgroundImage } = getComputedStyle(plate)

  return (
    backgroundColor.startsWith('rgb(') || backgroundImage.startsWith('url(')
  )
}

// The line of the ring at the top of the part. A small sign beside the words
// hides less than half of it.
function coversRingLine(cover: Element, part: HTMLElement) {
  const { outlineOffset, outlineWidth } = getComputedStyle(part)
  const coverBox = cover.getBoundingClientRect()
  const partBox = part.getBoundingClientRect()
  const lineBottom = partBox.top - Number.parseFloat(outlineOffset)
  const lineTop = lineBottom - Number.parseFloat(outlineWidth)

  return (
    coverBox.width > partBox.width / 2 &&
    coverBox.top <= lineTop + 0.5 &&
    coverBox.bottom >= lineBottom
  )
}

async function expectMarkAround(field: HTMLElement) {
  leaveFocusedPart()
  await waitForDrawing()

  if (field.isConnected == false) {
    return
  }

  const frames = listFrames(field)
  const looksBefore = frames.map(describeLook)

  field.focus({ preventScroll: true })

  // Some fields go away or give the focus on as soon as they get it.
  if (document.activeElement != field) {
    return
  }

  expect(getComputedStyle(field).outlineStyle, describePart(field)).not.toBe(
    'auto',
  )

  // Only the look of what was there before counts. A list that opens is no mark.
  await waitFor(function showsTheMark() {
    expect(
      frames.map(describeLook),
      `${describePart(field)} shows no focus`,
    ).not.toEqual(looksBefore)
  })
}

function listShownParts(selectors: string[]) {
  const parts = document.querySelectorAll<HTMLElement>(selectors.join(', '))

  return [...parts].filter(function canBeUsed(part) {
    const { width, height } = part.getBoundingClientRect()
    const isBlocked = part.matches(
      ':disabled, input:read-only, textarea:read-only',
    )

    // Drawn a second time only for the eye: no key gets there.
    const isOnlyForTheEye = part.matches('[aria-hidden=true] [tabindex="-1"]')

    return (
      width > 2 && height > 2 && isBlocked == false && isOnlyForTheEye == false
    )
  })
}

function leaveFocusedPart() {
  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur()
  }
}

function waitForDrawing() {
  return new Promise(function drawTwice(goOn) {
    requestAnimationFrame(function drawOnce() {
      requestAnimationFrame(goOn)
    })
  })
}

function listFrames(field: HTMLElement) {
  const frames: Element[] = []

  // A code field lies unseen over its digits, so a ring on it shows nothing.
  if (Number(getComputedStyle(field).opacity) > 0.1) {
    frames.push(field)
  }

  const tallestFrame = field.offsetHeight + MOST_ROOM_AROUND_A_FIELD
  let frame = field.parentElement

  for (let depth = 0; depth < FRAMES_AROUND_A_FIELD; depth += 1) {
    if (frame == null || frame.offsetHeight > tallestFrame) {
      break
    }

    const partsInFrame = frame.querySelectorAll(
      ':scope > div, :scope > * path, :scope > div > div > div',
    )

    frames.push(frame, ...partsInFrame)
    frame = frame.parentElement
  }

  return frames
}

function describeLook(part: Element) {
  const look = getComputedStyle(part)

  return [
    look.borderTopColor,
    look.borderBottomColor,
    look.borderBottomWidth,
    look.boxShadow,
    look.height,
    look.outlineStyle,
    look.outlineWidth,
    look.stroke,
  ].join(' ')
}

function describePart(part: HTMLElement) {
  const name = part.getAttribute('aria-label') ?? part.textContent

  return `<${part.tagName.toLowerCase()}> “${name}”`
}

// The canvas writes every solid color as six hex digits.
function readSolidColor(color: string): string {
  const picture = document.createElement('canvas').getContext('2d')

  if (picture == null) {
    throw new Error('The browser can’t draw a picture')
  }

  picture.fillStyle = color

  return String(picture.fillStyle)
}
