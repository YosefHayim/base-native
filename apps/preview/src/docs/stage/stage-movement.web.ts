import type { ThemeMode } from 'touchmade/theme-toggle'

import { SCROLLER_ID } from '../section-glide'
import { narrowestWindowWithTopLinks } from '../window-widths'
import { copyAsPicture } from './copy-as-picture'
import { measureDrawnOutline } from './drawn-outline'
import { makeRoomForSettings } from './settings-room'

const MOVE_MILLISECONDS = 360
const FADE_MILLISECONDS = 160
const MOVE_CURVE = 'cubic-bezier(0.22,0.8,0.24,1)'

// Between two phones that stand beside each other.
const GAP_BETWEEN_PHONES = 44

const GAP_ABOVE_DOCK = 20
const GAP_BELOW_ACTIONS = 16
const LOWEST_SETTINGS = 240

// What leaves, or what comes. The switch above the phones only fades with it.
interface StagePart {
  whole: HTMLElement
  moving: HTMLElement
  body: DOMRect | null
}

let keptPictures: StagePart[] = []

// The old stage fades out as a picture over the new one, so there is never an
// empty moment and never a second living component. Call it before a change.
export function keepPictureOfStage(themeMode: ThemeMode) {
  const code = document.getElementById('stage-code')
  const shownPart = code ?? document.getElementById('stage-object')

  keepPlacesBelow()
  keepPicture(shownPart, themeMode)
}

// Another theme changes every color of the stage, so all of it fades at once.
export function keepPictureOfTheme(themeMode: ThemeMode) {
  keepPicture(document.getElementById('preview'), themeMode)
}

interface KeptPlace {
  part: Element
  top: number
}

let keptPlaces: KeptPlace[] = []

// Settings in a narrow window, or a taller device, push everything below them
// down. Those parts glide there instead of jumping.
export function keepPlacesBelow() {
  const stage = document.getElementById('preview')
  const dock = document.getElementById('stage-dock')

  if (stage == null || dock == null) {
    return
  }

  const allSections = [...(stage.parentElement?.children ?? [])]
  const sectionsBelow = allSections.slice(allSections.indexOf(stage) + 1)

  keptPlaces = [dock, ...sectionsBelow].map(function readPlace(part) {
    return { part, top: part.getBoundingClientRect().top }
  })
}

function glideFromKeptPlaces() {
  const places = keptPlaces

  keptPlaces = []

  for (const { part, top } of places) {
    const wayBack = top - part.getBoundingClientRect().top

    if (Math.abs(wayBack) > 1 && part instanceof HTMLElement) {
      move(part, [`translateY(${wayBack}px)`, 'none'])
    }
  }
}

export function keepPictureOfSettings(themeMode: ThemeMode) {
  const settings = document.getElementById('stage-settings')
  const picture = keepPicture(settings, themeMode)

  if (picture != null) {
    keptPictures = keptPictures.filter(function isOther(kept) {
      return kept != picture
    })

    // The way they came, see settingsEnter.
    let wayOut = 'translateX(40px)'

    if (window.innerWidth < narrowestWindowWithTopLinks) {
      wayOut = 'translateY(40px)'
    }

    fadeOut(picture)
    move(picture.whole, ['none', wayOut])
  }
}

function keepPicture(
  original: HTMLElement | null,
  themeMode: ThemeMode,
): StagePart | null {
  const pictures = document.getElementById('stage-pictures')

  if (original == null || pictures == null) {
    return null
  }

  // From now on the stage doesn't arrive any more, it changes.
  document.getElementById('preview')?.setAttribute('data-changed', '')

  const whole = document.createElement('div')

  whole.setAttribute('data-theme-scope', themeMode)
  copyAsPicture({ original, frame: whole, place: pictures })

  const kept = {
    whole,
    moving: findMovingPart(whole),
    body: measureBody(original),
  }

  keptPictures.push(kept)

  return kept
}

function findMovingPart(whole: HTMLElement) {
  return whole.querySelector<HTMLElement>('#stage-phones') ?? whole
}

// Call it as soon as the new stage is drawn, before anybody sees it.
export function bringInNewStage() {
  const code = document.getElementById('stage-code')
  const shownPart = code ?? document.getElementById('stage-object')
  const pictures = keptPictures

  keptPictures = []
  glideFromKeptPlaces()

  if (shownPart == null) {
    return
  }

  const newStage: StagePart = {
    whole: shownPart,
    moving: findMovingPart(shownPart),
    body: measureBody(shownPart),
  }

  for (const picture of pictures) {
    fadeOut(picture)
    changeBody(picture, newStage)
  }
}

// The old body grows or shrinks into the outline of the new one while the new
// one takes over, so there is only one movement to see.
function changeBody(oldStage: StagePart, newStage: StagePart) {
  const { moving: oldPart, body: oldBody } = oldStage
  const { moving: newPart, body: newBody } = newStage

  if (oldBody == null || newBody == null) {
    return
  }

  const isSameSize =
    Math.abs(oldBody.width - newBody.width) < 2 &&
    Math.abs(oldBody.height - newBody.height) < 2
  const isSamePlace =
    Math.abs(oldBody.left - newBody.left) < 2 &&
    Math.abs(oldBody.top - newBody.top) < 2

  if (isSameSize && isSamePlace) {
    return
  }

  newStage.whole.animate(
    { opacity: [0, 1] },
    { duration: FADE_MILLISECONDS, easing: 'linear' },
  )
  move(
    oldPart,
    ['none', writeMovement(oldPart, oldBody, newBody)],
    writeMiddle(oldPart, oldBody),
  )
  move(
    newPart,
    [writeMovement(newPart, newBody, oldBody), 'none'],
    writeMiddle(newPart, newBody),
  )
}

// Both bodies keep their form, so no round corner gets bent: each one grows or
// shrinks until it fits into the outline of the other.
function writeMovement(moving: HTMLElement, from: DOMRect, to: DOMRect) {
  const widthChange = to.width / from.width
  const heightChange = to.height / from.height
  const scale = Math.min(widthChange, heightChange)

  const drawnTimes = readDrawnTimes(moving)
  const moveX = to.left + to.width / 2 - (from.left + from.width / 2)
  const moveY = to.top + to.height / 2 - (from.top + from.height / 2)

  return `translate(${moveX / drawnTimes}px,${moveY / drawnTimes}px) scale(${scale})`
}

function writeMiddle(moving: HTMLElement, body: DOMRect) {
  const place = moving.getBoundingClientRect()
  const drawnTimes = readDrawnTimes(moving)
  const middleX = body.left + body.width / 2 - place.left
  const middleY = body.top + body.height / 2 - place.top

  return `${middleX / drawnTimes}px ${middleY / drawnTimes}px`
}

// Beside the settings the whole stage may be a little smaller.
function readDrawnTimes(moving: HTMLElement) {
  return moving.getBoundingClientRect().width / Math.max(1, moving.offsetWidth)
}

function move(
  part: HTMLElement,
  transform: [string, string],
  middle = '50% 50%',
) {
  if (prefersReducedMotion()) {
    return
  }

  part.animate(
    { transform, transformOrigin: [middle, middle] },
    { duration: MOVE_MILLISECONDS, easing: MOVE_CURVE, fill: 'backwards' },
  )
}

// The new stage is there first, so nobody looks through both of them.
function fadeOut({ whole }: StagePart) {
  const opacity = [whole.style.opacity, '0']
  let timing: KeyframeAnimationOptions = {
    delay: FADE_MILLISECONDS / 2,
    duration: MOVE_MILLISECONDS - FADE_MILLISECONDS / 2,
    easing: MOVE_CURVE,
    fill: 'forwards',
  }

  if (prefersReducedMotion()) {
    timing = { duration: FADE_MILLISECONDS, fill: 'forwards' }
  }

  const leaving = whole.animate({ opacity }, timing)

  leaving.addEventListener('finish', function removePicture() {
    whole.remove()
  })
}

// The device or the component itself, without the free room around it.
function measureBody(shownPart: Element | null) {
  // All of the stage stays where it is.
  if (shownPart == null || shownPart.id == 'preview') {
    return null
  }

  const devices = findDevices(shownPart)

  if (devices.length > 0) {
    return measureAround(devices)
  }

  if (shownPart.id == 'stage-code') {
    return shownPart.getBoundingClientRect()
  }

  return measureDrawnOutline(shownPart)
}

function measureAround(devices: HTMLElement[]) {
  let left = Number.POSITIVE_INFINITY
  let top = Number.POSITIVE_INFINITY
  let right = 0
  let bottom = 0

  for (const device of devices) {
    const place = device.getBoundingClientRect()

    left = Math.min(left, place.left)
    top = Math.min(top, place.top)
    right = Math.max(right, place.right)
    bottom = Math.max(bottom, place.bottom)
  }

  return new DOMRect(left, top, right - left, bottom - top)
}

function findDevices(shownPart: Element) {
  const devices = shownPart.querySelectorAll<HTMLElement>(
    '[data-testid=device]',
  )

  return [...devices].filter(function isShown(device) {
    return device.closest('[inert]') == null
  })
}

// Sizes without the scale that the stage already gave them.
function measureBodyWidth(object: HTMLElement) {
  const devices = findDevices(object)

  if (devices.length > 0) {
    const deviceWidths = devices.map(function readWidth(device) {
      return device.offsetWidth
    })
    const gaps = GAP_BETWEEN_PHONES * (devices.length - 1)

    return deviceWidths.reduce(function addUp(sum, width) {
      return sum + width
    }, gaps)
  }

  // While the stage glides, both of these are drawn with the same scale.
  const drawnTimes = object.getBoundingClientRect().width / object.offsetWidth
  const outline = measureDrawnOutline(object)

  return outline.width / drawnTimes
}

// Puts the settings beside the component, and the component beside the settings
// where both don't fit. It all moves by transform, so nothing is laid out again.
export function arrangeSettings(isOpen: boolean) {
  const stage = document.getElementById('preview')
  const middle = document.getElementById('stage-middle')
  const object = document.getElementById('stage-object')
  const actions = document.getElementById('stage-actions')
  const dock = document.getElementById('stage-dock')

  if (
    stage == null ||
    middle == null ||
    object == null ||
    actions == null ||
    dock == null
  ) {
    return
  }

  if (isOpen == false) {
    stage.style.setProperty('--stage-shift', '0px')
    stage.style.setProperty('--stage-scale', '1')

    return
  }

  const { shift, scale } = makeRoomForSettings({
    roomWidth: middle.offsetWidth,
    bodyWidth: measureBodyWidth(object),
  })
  const stageTop = stage.getBoundingClientRect().top
  const middlePlace = middle.getBoundingClientRect()
  const actionsBottom = actions.getBoundingClientRect().bottom
  const top = actionsBottom + GAP_BELOW_ACTIONS

  const scroller = document.getElementById(SCROLLER_ID)
  const windowTop = scroller?.getBoundingClientRect().top ?? 0
  const dockTop = dock.getBoundingClientRect().top
  const bottom = Math.min(middlePlace.bottom, dockTop - GAP_ABOVE_DOCK)
  const visibleHeight = bottom - Math.max(top, windowTop + GAP_BELOW_ACTIONS)

  stage.style.setProperty('--stage-shift', `${shift}px`)
  stage.style.setProperty('--stage-scale', String(scale))
  stage.style.setProperty('--settings-top', `${top - stageTop}px`)
  stage.style.setProperty(
    '--settings-end',
    `${stage.offsetHeight - (middlePlace.bottom - stageTop)}px`,
  )
  stage.style.setProperty(
    '--settings-height',
    `${Math.max(LOWEST_SETTINGS, visibleHeight)}px`,
  )
  stage.style.setProperty('--dock-height', `${dock.offsetHeight}px`)
}

// In a narrow window the settings cover the lower half. What they change glides
// into the upper half: its top, or its middle where all of it doesn't fit.
export function showStageAboveSettings() {
  const scroller = document.getElementById(SCROLLER_ID)
  const glide = document.getElementById('stage-glide')
  const settings = document.getElementById('stage-settings')
  const dock = document.getElementById('stage-dock')

  if (scroller == null || glide == null || settings == null || dock == null) {
    return
  }

  const glidePlace = glide.getBoundingClientRect()
  const settingsPlace = settings.getBoundingClientRect()
  const isBeside = settingsPlace.left > glidePlace.left + glidePlace.width / 2

  if (isBeside) {
    return
  }

  const windowTop = scroller.getBoundingClientRect().top
  const coveredHeight =
    settings.offsetHeight + dock.offsetHeight + 2 * GAP_ABOVE_DOCK
  const freeHeight = scroller.clientHeight - coveredHeight
  const hiddenHeight = Math.max(0, glidePlace.height - freeHeight)
  let behavior: ScrollBehavior = 'smooth'

  if (prefersReducedMotion()) {
    behavior = 'auto'
  }

  scroller.scrollBy({
    top: glidePlace.top + hiddenHeight / 2 - windowTop - GAP_BELOW_ACTIONS,
    behavior,
  })
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
