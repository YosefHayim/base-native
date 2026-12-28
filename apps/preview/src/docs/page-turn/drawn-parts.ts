import type { MovingPart, Part } from './moving-parts'

const GLIDE_TIME = 520
const GLIDE = 'cubic-bezier(.3,1.12,.4,1)'
// From the start of the first part to the start of the last, for any number.
const TIME_FOR_ALL_STARTS = 140

const APPEAR_TIME = 160
const FIRST_PRESS_AT = 200
const TIME_FOR_ALL_PRESSES = 1500

interface PartsToDraw {
  // One group for each screen.
  groups: MovingPart[][]
  layer: HTMLElement | null
  // These parts give their place to the new ones, exactly where they are.
  shownBefore: HTMLElement | null
}

export function drawParts({ groups, layer, shownBefore }: PartsToDraw) {
  const partsPlace = document.createElement('div')
  const layerPlace = layer?.getBoundingClientRect()
  let shownOpacity = 0

  if (shownBefore != null) {
    shownOpacity = Number(getComputedStyle(shownBefore).opacity)
  }

  partsPlace.className = 'page-parts'
  layer?.append(partsPlace)

  // The parts know their places in the window.
  if (layerPlace != null) {
    partsPlace.style.left = `${-layerPlace.left}px`
    partsPlace.style.top = `${-layerPlace.top}px`
  }

  for (const movingParts of groups) {
    const group = document.createElement('div')

    partsPlace.append(group)

    for (const [place, movingPart] of movingParts.entries()) {
      const turnOfPart = place / movingParts.length
      const drawnPart = drawPart(movingPart, turnOfPart)

      group.append(drawnPart)
      glide(drawnPart, movingPart, turnOfPart)
    }
  }

  if (shownOpacity < 1) {
    partsPlace.animate({ opacity: [shownOpacity, 1] }, APPEAR_TIME)
  }

  return partsPlace
}

// Where the parts of each screen are now, also in the middle of their way.
export function readDrawnParts(partsPlace: HTMLElement): Part[][] {
  return [...partsPlace.children].map(function readGroup(group) {
    return [...group.children].map(readDrawnPart)
  })
}

// Another page was asked for while the parts were on their way.
export function holdParts(partsPlace: HTMLElement) {
  for (const animation of partsPlace.getAnimations({ subtree: true })) {
    animation.pause()
  }
}

function readDrawnPart(drawnPart: Element): Part {
  const { x, y, width, height } = drawnPart.getBoundingClientRect()
  const corner = Number(drawnPart.getAttribute('data-corner'))

  if (drawnPart.getAttribute('data-kind') == 'frame') {
    return { kind: 'frame', x, y, width, height, corner }
  }

  return { kind: 'block', x, y, width, height, corner }
}

// turnOfPart is 0 for the first part and almost 1 for the last.
function drawPart({ to }: MovingPart, turnOfPart: number) {
  const drawnPart = document.createElement('div')
  const pressedAt = FIRST_PRESS_AT + turnOfPart * TIME_FOR_ALL_PRESSES

  drawnPart.className = 'page-part'
  drawnPart.setAttribute('data-kind', to.kind)
  drawnPart.setAttribute('data-corner', to.corner.toString())
  Object.assign(drawnPart.style, {
    left: `${to.x}px`,
    top: `${to.y}px`,
    width: `${to.width}px`,
    height: `${to.height}px`,
    borderRadius: `${to.corner}px`,
    animationDelay: `${pressedAt}ms`,
  })

  return drawnPart
}

function glide(
  drawnPart: HTMLElement,
  { from, to, isLeaving }: MovingPart,
  turnOfPart: number,
) {
  const timing = {
    delay: turnOfPart * TIME_FOR_ALL_STARTS,
    duration: GLIDE_TIME,
    easing: GLIDE,
    fill: 'backwards',
  } as const

  if (isLeaving) {
    drawnPart.animate(
      { opacity: [1, 0] },
      { ...timing, easing: 'ease-in', fill: 'both' },
    )
  }

  if (from == to) {
    return
  }

  const moveX = from.x + from.width / 2 - to.x - to.width / 2
  const moveY = from.y + from.height / 2 - to.y - to.height / 2
  const wider = from.width / to.width
  const higher = from.height / to.height

  drawnPart.animate(
    {
      transform: [
        `translate(${moveX}px,${moveY}px) scale(${wider},${higher})`,
        'none',
      ],
    },
    timing,
  )

  // A stretched part would have stretched corners.
  drawnPart.animate(
    {
      borderRadius: [
        `${from.corner / wider}px / ${from.corner / higher}px`,
        `${to.corner}px / ${to.corner}px`,
      ],
    },
    timing,
  )
}
