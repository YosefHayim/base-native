import { measureQuestionRoom } from './question-in-front'

interface Rooms {
  // In the middle of the window, where a part works.
  middle: HTMLElement
  // Over the whole window, for parts on their way back.
  wayBack: HTMLElement
}

// A slot is the place of a part in its row, and stays free while the part is
// away. The part itself is moved in the page and never drawn a second time, so
// it keeps everything that somebody did with it.
export interface PartCarrier {
  bringForward: (slot: HTMLElement) => void
  // For a window that has changed while the part is in the middle.
  fitWindow: (slot: HTMLElement) => void
  putBack: (slot: HTMLElement, whenBack: () => void) => void
  putAllBackAtOnce: () => void
}

export const FORWARD_MILLISECONDS = 560
const BACK_MILLISECONDS = 440
const FORWARD_EASING = 'cubic-bezier(.2,1.08,.36,1)'
const BACK_EASING = 'cubic-bezier(.4,0,.1,1)'

// Around a part in the middle: the name and the command below it, and some air
// above it.
const ROOM_ABOVE_AND_BELOW = 200
const ROOM_BESIDE = 200
const ROOM_BESIDE_ON_PHONE = 36
const ROOM_ABOVE_AND_BELOW_ON_PHONE = 294
const LARGEST_ZOOM = 1.6
const PHONE_WINDOW = 760

const settingsWhileAway = ['--zoom', 'position', 'left', 'top']

function isMotionReduced(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

function readZoom(element: HTMLElement): number {
  return Number(getComputedStyle(element).getPropertyValue('--zoom'))
}

// How large a part can be in the middle of this window.
function pickForwardZoom(carrier: HTMLElement, questionRoom: number): number {
  const rowZoom = readZoom(carrier)
  const width = carrier.offsetWidth / rowZoom
  const height = carrier.offsetHeight / rowZoom
  let roomBeside = ROOM_BESIDE
  let roomAboveAndBelow = ROOM_ABOVE_AND_BELOW

  if (window.innerWidth < PHONE_WINDOW) {
    roomBeside = ROOM_BESIDE_ON_PHONE
    roomAboveAndBelow = ROOM_ABOVE_AND_BELOW_ON_PHONE
  }

  return Math.min(
    LARGEST_ZOOM,
    (window.innerWidth - roomBeside) / width,
    (window.innerHeight - questionRoom - roomAboveAndBelow) / height,
  )
}

// Lets the part start where it was seen last and end in its new place.
function moveFrom(
  carrier: HTMLElement,
  seenBefore: DOMRect,
  timing: { duration: number; easing: string },
): Animation {
  const place = carrier.getBoundingClientRect()
  const scale = seenBefore.width / place.width
  const toLeft = seenBefore.left - place.left
  const toTop = seenBefore.top - place.top
  let { duration } = timing

  if (isMotionReduced()) {
    duration = 1
  }

  return carrier.animate(
    [
      { transform: `translate(${toLeft}px,${toTop}px) scale(${scale})` },
      { transform: 'none' },
    ],
    { easing: timing.easing, duration },
  )
}

function stopMoving(carrier: HTMLElement) {
  for (const animation of carrier.getAnimations()) {
    animation.cancel()
  }
}

export function createPartCarrier({ middle, wayBack }: Rooms): PartCarrier {
  const partsAway = new Map<HTMLElement, HTMLElement>()
  const arrivals = new Map<HTMLElement, () => void>()

  function findPart(slot: HTMLElement): HTMLElement | null {
    return (
      partsAway.get(slot) ?? slot.querySelector<HTMLElement>('[data-carrier]')
    )
  }

  function fillWindow(carrier: HTMLElement) {
    const questionRoom = measureQuestionRoom()
    const zoom = pickForwardZoom(carrier, questionRoom)
    const stage = middle.parentElement

    stage?.style.setProperty('--question-room', `${questionRoom}px`)
    carrier.style.setProperty('--zoom', String(zoom))
  }

  function standInRow(slot: HTMLElement, carrier: HTMLElement) {
    stopMoving(carrier)

    for (const setting of settingsWhileAway) {
      carrier.style.removeProperty(setting)
    }

    carrier.inert = true
    slot.append(carrier)
    partsAway.delete(slot)
    arrivals.delete(slot)
  }

  return {
    bringForward(slot) {
      const carrier = findPart(slot)

      if (carrier == null) {
        return
      }

      const seenBefore = carrier.getBoundingClientRect()
      const isOnItsWayBack = partsAway.has(slot)

      if (isOnItsWayBack) {
        standInRow(slot, carrier)
      }

      partsAway.set(slot, carrier)
      fillWindow(carrier)
      carrier.inert = false
      middle.append(carrier)

      moveFrom(carrier, seenBefore, {
        duration: FORWARD_MILLISECONDS,
        easing: FORWARD_EASING,
      })
    },

    fitWindow(slot) {
      const carrier = partsAway.get(slot)

      if (carrier != null) {
        fillWindow(carrier)
      }
    },

    putBack(slot, whenBack) {
      const carrier = findPart(slot)

      if (carrier == null) {
        return
      }

      // Everything is measured before anything changes, so the browser lays the
      // page out only once.
      const seenBefore = carrier.getBoundingClientRect()
      const placeInRow = slot.getBoundingClientRect()
      const rowZoom = readZoom(slot)

      stopMoving(carrier)
      carrier.inert = true
      carrier.style.setProperty('--zoom', String(rowZoom))
      carrier.style.position = 'absolute'
      carrier.style.left = `${placeInRow.left}px`
      carrier.style.top = `${placeInRow.top}px`
      wayBack.append(carrier)

      const movement = moveFrom(carrier, seenBefore, {
        duration: BACK_MILLISECONDS,
        easing: BACK_EASING,
      })

      function arrive() {
        // It was brought forward again before it arrived.
        if (arrivals.get(slot) != arrive || carrier == null) {
          return
        }

        standInRow(slot, carrier)
        whenBack()
      }

      arrivals.set(slot, arrive)
      movement.addEventListener('finish', arrive)
    },

    putAllBackAtOnce() {
      for (const [slot, carrier] of [...partsAway]) {
        standInRow(slot, carrier)
      }
    },
  }
}
