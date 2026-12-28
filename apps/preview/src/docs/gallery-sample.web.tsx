import {
  type ComponentType,
  type CSSProperties,
  type Dispatch,
  type SetStateAction,
  use,
  useEffect,
  useRef,
  useState,
} from 'react'

import type { CatalogueHref } from './catalogue'
import type { GallerySampleProps } from './gallery-sample'
import { loadedSamples } from './loaded-samples'
import { SampleFrame } from './samples/sample-frame'
import { useIsNear } from './samples/use-is-near'
import { useWasBuiltAhead } from './stage/use-was-built-ahead'

// A sample is a script of its own. The page is built with a picture of it, and
// the picture stays until somebody comes near and the sample itself is there.
export function GallerySample({
  href,
  isShownFirst = false,
  isFarDown = false,
}: GallerySampleProps) {
  const wasBuiltAhead = useWasBuiltAhead()
  const [Sample, setSample] = useState<ComponentType | undefined>(
    function readKnownSample() {
      if (isFarDown && wasBuiltAhead) {
        return
      }

      return loadedSamples.find(href)
    },
  )

  // Only on arrival: a card that already stands there never makes a page wait.
  const [isAwaited] = useState(isShownFirst && wasBuiltAhead == false)

  if (isAwaited) {
    use(loadedSamples.load(href))
  }

  if (Sample == null) {
    return (
      <SampleFrame>
        <SamplePicture
          key="picture"
          href={href}
          isFarDown={isFarDown}
          onArrival={setSample}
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

// React draws a card only after the one before it, and a card that is shown
// first waits for its sample. So all of them are asked for before the first card.
export function useSamplesTogether(hrefs: readonly CatalogueHref[]) {
  const wasBuiltAhead = useWasBuiltAhead()

  if (wasBuiltAhead) {
    return
  }

  for (const href of hrefs) {
    loadedSamples.load(href).catch(leaveToTheCard)
  }
}

function leaveToTheCard() {}

interface SamplePictureProps {
  href: CatalogueHref
  isFarDown: boolean
  onArrival: Dispatch<SetStateAction<ComponentType | undefined>>
}

function SamplePicture({ href, isFarDown, onArrival }: SamplePictureProps) {
  const place = useRef<HTMLDivElement>(null)
  const isNear = useIsNear(place, pickDistance(isFarDown))

  useEffect(
    function loadWhenNear() {
      if (isNear == false) {
        return
      }

      async function showSample() {
        try {
          const loadedSample = await loadedSamples.load(href)

          onArrival(function keepComponent() {
            return loadedSample
          })
        } catch (error) {
          // The link around it still works. Whoever comes back here asks again.
          console.error({ error })
          loadedSamples.forgetLost()
        }
      }

      showSample()
    },
    [href, isNear, onArrival],
  )

  return (
    <div
      data-testid="gallery-sample"
      ref={place}
      suppressHydrationWarning
      // biome-ignore lint/security/noDangerouslySetInnerHtml: always empty, so React keeps what the build drew.
      dangerouslySetInnerHTML={PICTURE_OF_THE_BUILD}
      style={samplePlace}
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

// React leaves what already stands in an element alone while this stays the
// same object.
const PICTURE_OF_THE_BUILD = { __html: '' }

const samplePlace: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '100%',
}
