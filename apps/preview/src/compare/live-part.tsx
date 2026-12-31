import { type CSSProperties, useRef } from 'react'

import { useIsNear } from '@/docs/card-pictures/use-is-near'
import { BuiltPicture, useLatePart } from '@/docs/window/late-part'

import { type LivePartName, liveParts } from './live-parts'

interface LivePartProps {
  name: LivePartName
  // Holds the room when somebody comes from another page. Then nothing stands
  // here until the script is there.
  height: number
}

// What the build drew of a component, until somebody comes near. Then the
// component itself takes its place, and works. A press on the drawing is kept for
// it, see early-presses.tsx.
export function LivePart({ name, height }: LivePartProps) {
  const place = useRef<HTMLDivElement>(null)
  const isNear = useIsNear(place, '500px 0px')
  const { Part, showPart } = useLatePart({
    parts: liveParts,
    name,
    isShownFirst: false,
    isLeftOut: false,
  })
  const room: CSSProperties = { minHeight: height }

  if (Part == null) {
    return (
      <BuiltPicture
        className="compare-live"
        data-live-part={name}
        isNear={isNear}
        name={name}
        onArrival={showPart}
        parts={liveParts}
        placeRef={place}
        style={room}
      />
    )
  }

  return (
    <div className="compare-live" data-live-part={name} style={room}>
      <Part />
    </div>
  )
}
