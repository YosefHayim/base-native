import { useLayoutEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import type { SignName } from '../list/signs'
import { componentParts } from './component-parts'
import {
  type MovingPart,
  matchParts,
  type Part,
  placeParts,
} from './moving-parts'

interface PartsLookProps {
  name: SignName
  // What stood in the phone before. Nothing, when this is the first page.
  lastName: SignName | undefined
}

const GLIDE_TIME = 620
// From the start of the first part to the start of the last, for any number.
const TIME_FOR_ALL_STARTS = 200
const TIME_FOR_ALL_PRESSES = 1500
const GLIDE = 'cubic-bezier(.3,1.120,.4,1)'

// Only until the real one is measured, before the first picture.
const USUAL_SCREEN_HEIGHT = 761

// The parts of the last component glide to their places in the next one. There
// they wait, pressed one after the other.
export function PartsLook({ name, lastName }: PartsLookProps) {
  const look = useRef<HTMLDivElement>(null)
  const placedParts = useRef<Part[]>([])
  const [movingParts, setMovingParts] = useState(function standInPlace() {
    const from = placeParts(componentParts[name], USUAL_SCREEN_HEIGHT)
    const to = placeParts(componentParts[name], USUAL_SCREEN_HEIGHT)

    return matchParts(from, to)
  })
  const isMotionReduced = useReducedMotion()

  useLayoutEffect(
    function planGlide() {
      const screenHeight = look.current?.offsetHeight ?? 0
      const nextParts = placeParts(componentParts[name], screenHeight)
      let oldParts = placedParts.current

      if (oldParts.length == 0) {
        oldParts = placeParts(componentParts[lastName ?? name], screenHeight)
      }

      placedParts.current = nextParts
      setMovingParts(matchParts(oldParts, nextParts))
    },
    [name, lastName],
  )

  useLayoutEffect(
    function glideToNewPlaces() {
      const shownParts = [...(look.current?.children ?? [])]

      for (const [place, shownPart] of shownParts.entries()) {
        const movingPart = movingParts[place]

        if (movingPart != null) {
          const turn = place / movingParts.length

          glide({ shownPart, movingPart, turn, isMotionReduced })
        }
      }
    },
    [movingParts, isMotionReduced],
  )

  return (
    <div className="load-look load-parts" ref={look}>
      {movingParts.map(function showPart({ to }, place) {
        const turn = place / movingParts.length

        return (
          <div
            className="load-part"
            data-kind={to.kind}
            // The same place is the same part, also in the next component.
            key={`part ${place.toString()}`}
            style={{
              left: to.x,
              top: to.y,
              width: to.width,
              height: to.height,
              borderRadius: to.corner,
              animationDelay: `${GLIDE_TIME + turn * TIME_FOR_ALL_PRESSES}ms`,
              ...{ '--load-turn': `${turn * TIME_FOR_ALL_STARTS}ms` },
            }}
          />
        )
      })}
    </div>
  )
}

interface Glide {
  shownPart: Element
  movingPart: MovingPart
  // 0 for the first part, almost 1 for the last.
  turn: number
  isMotionReduced: boolean
}

// A part that left before may be needed again for the next component. The
// presses are written in CSS and go on.
function forgetLastGlide(shownPart: Element) {
  for (const animation of shownPart.getAnimations()) {
    if (animation instanceof CSSAnimation == false) {
      animation.cancel()
    }
  }
}

function glide({ shownPart, movingPart, turn, isMotionReduced }: Glide) {
  const { from, to, isLeaving } = movingPart

  forgetLastGlide(shownPart)

  // A card may have no older card that it could come from.
  const appearsInPlace = isMotionReduced || from == to

  if (appearsInPlace && isLeaving) {
    shownPart.animate({ opacity: [0, 0] }, { duration: 1, fill: 'both' })

    return
  }

  // It must not hold the part afterwards, because the part fades out later.
  if (appearsInPlace) {
    shownPart.animate({ opacity: [0, 1] }, 160)

    return
  }

  const moveX = from.x + from.width / 2 - to.x - to.width / 2
  const moveY = from.y + from.height / 2 - to.y - to.height / 2
  const wider = from.width / to.width
  const higher = from.height / to.height
  const timing = {
    delay: turn * TIME_FOR_ALL_STARTS,
    duration: GLIDE_TIME,
    easing: GLIDE,
    fill: 'backwards',
  } as const

  shownPart.animate(
    [
      {
        transform: `translate(${moveX}px,${moveY}px) scale(${wider},${higher})`,
      },
      { transform: 'none' },
    ],
    timing,
  )

  // A stretched part would have stretched corners.
  const fromCorner = Math.min(from.corner, from.width / 2, from.height / 2)

  shownPart.animate(
    {
      borderRadius: [
        `${fromCorner / wider}px / ${fromCorner / higher}px`,
        `${to.corner}px / ${to.corner}px`,
      ],
    },
    timing,
  )

  if (isLeaving) {
    shownPart.animate(
      { opacity: [1, 0] },
      { ...timing, easing: 'ease-in', fill: 'both' },
    )
  }
}
