import { type ReactNode, useRef, useState } from 'react'

import { useIsNear } from './use-is-near'

interface LateSampleProps {
  // The room it takes until it is drawn, so nothing below moves.
  height?: number
  children: ReactNode
}

// About two windows, so a sample is there before anybody scrolls to it.
const ROOM_AROUND_WINDOW = '1600px'

// For a large drawing whose script the page has anyway: it is drawn on the way
// to it, because Google reads only the first 2 MB of a page. A sample with a
// script of its own is a GallerySample.
export function LateSample({ height = 0, children }: LateSampleProps) {
  const place = useRef<HTMLDivElement>(null)
  const isNear = useIsNear(place, ROOM_AROUND_WINDOW)
  const [isDrawn, setIsDrawn] = useState(false)

  // It stays from then on.
  if (isNear && isDrawn == false) {
    setIsDrawn(true)
  }

  if (isDrawn) {
    return children
  }

  return <div ref={place} style={{ height }} />
}
