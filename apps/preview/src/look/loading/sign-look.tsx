import { useLayoutEffect, useRef } from 'react'
import type { IconShape } from 'touchmade/icon-shapes'
import { useReducedMotion } from 'touchmade/use-reduced-motion'

import { SignShape } from '../list/sign'
import { type ListSign, listSigns, type SignName } from '../list/signs'
import { drawLines, openIntoComponent, sendLight } from './sign-pen'

interface SignLookProps {
  name: SignName
  isArriving: boolean
}

const SIGN_SIZE = 112

// One pen draws the sign of the component. When the component is there, the
// shape of the sign opens into it.
export function SignLook({ name, isArriving }: SignLookProps) {
  const look = useRef<HTMLDivElement>(null)
  const pen = useRef<SVGGElement>(null)
  const light = useRef<SVGGElement>(null)
  const isMotionReduced = useReducedMotion()

  const { still = [], moving, isInFront }: ListSign = listSigns[name]
  let frontLook = {}

  if (isInFront == true) {
    frontLook = { fill: 'var(--tm-background)' }
  }

  useLayoutEffect(
    function drawWithOnePen() {
      if (pen.current == null || light.current == null || isMotionReduced) {
        return
      }

      drawLines([...pen.current.children])
      sendLight([...light.current.children])
    },
    [isMotionReduced],
  )

  useLayoutEffect(
    function openShape() {
      if (isArriving && look.current != null) {
        openIntoComponent(look.current, isMotionReduced)
      }
    },
    [isArriving, isMotionReduced],
  )

  return (
    <div className="load-look" ref={look}>
      <svg
        aria-hidden
        className="load-sign"
        height={SIGN_SIZE}
        viewBox="0 0 24 24"
        width={SIGN_SIZE}
      >
        <g className="load-ghost">
          {still.map(drawShape)}
          {moving.map(drawShape)}
        </g>
        <g className="load-pen" ref={pen}>
          {still.map(drawShape)}
          {moving.map(function drawFrontShape(shape) {
            return <SignShape key={shape.id} look={frontLook} shape={shape} />
          })}
        </g>
        <g className="load-light" ref={light}>
          {still.map(drawShape)}
          {moving.map(drawShape)}
        </g>
      </svg>
    </div>
  )
}

function drawShape(shape: IconShape) {
  return <SignShape key={shape.id} shape={shape} />
}
