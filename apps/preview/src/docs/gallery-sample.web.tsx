import {
  type ComponentType,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
  useRef,
} from 'react'

import type { CatalogueHref } from './component-groups'
import type { GallerySampleProps } from './gallery-sample'
import { BuiltPicture, useLatePart, useLatePartsTogether } from './late-part'
import { loadedSamples } from './loaded-samples'
import { SampleFrame } from './samples/sample-frame'
import { useIsNear } from './samples/use-is-near'

// A sample is a script of its own. The page is built with a picture of it, and
// the picture stays until somebody comes near and the sample itself is there.
export function GallerySample({
  href,
  isShownFirst = false,
  isFarDown = false,
}: GallerySampleProps) {
  const { Part: Sample, showPart: showSample } = useLatePart({
    parts: loadedSamples,
    name: href,
    isShownFirst,
    isLeftOut: isFarDown,
  })

  if (Sample == null) {
    return (
      <SampleFrame>
        <SamplePicture
          key="picture"
          href={href}
          isFarDown={isFarDown}
          onArrival={showSample}
        />
      </SampleFrame>
    )
  }

  return (
    <SampleFrame>
      <div key="sample" data-testid="gallery-sample" style={samplePlace}>
        <Sample />
      </div>
    </SampleFrame>
  )
}

export function useSamplesTogether(hrefs: readonly CatalogueHref[]) {
  useLatePartsTogether({ parts: loadedSamples, names: hrefs })
}

interface SamplePictureProps {
  href: CatalogueHref
  isFarDown: boolean
  onArrival: Dispatch<SetStateAction<ComponentType | null>>
}

function SamplePicture({ href, isFarDown, onArrival }: SamplePictureProps) {
  const place = useRef<HTMLDivElement>(null)
  const isNear = useIsNear(place, pickDistance(isFarDown))

  return (
    <BuiltPicture
      data-testid="gallery-sample"
      isNear={isNear}
      name={href}
      parts={loadedSamples}
      placeRef={place}
      style={samplePlace}
      onArrival={onArrival}
    />
  )
}

// Without a picture there is nothing to look at yet, so the sample comes sooner.
function pickDistance(isFarDown: boolean) {
  if (isFarDown) {
    return '1600px'
  }

  return '400px'
}

const samplePlace: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '100%',
}
