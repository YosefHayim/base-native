import {
  type ComponentType,
  type CSSProperties,
  use,
  useEffect,
  useRef,
  useState,
} from 'react'

import type { GallerySampleProps } from './gallery-sample'
import { loadedSamples } from './loaded-samples'
import { SampleFrame } from './samples/sample-frame'
import { useWasBuiltAhead } from './stage/use-was-built-ahead'

// A sample is a script of its own. The page is built with a picture of it, and
// the picture stays until somebody comes near and the sample itself is there.
export function GallerySample({
  href,
  isShownFirst = false,
}: GallerySampleProps) {
  const wasBuiltAhead = useWasBuiltAhead()
  const place = useRef<HTMLDivElement>(null)
  const [Sample, setSample] = useState<ComponentType | undefined>(
    function readKnownSample() {
      return loadedSamples.find(href)
    },
  )

  const isAwaited = isShownFirst && wasBuiltAhead == false

  if (Sample == null && isAwaited) {
    use(loadedSamples.load(href))
  }

  const isMissing = Sample == null

  useEffect(
    function loadWhenNear() {
      if (place.current == null || isMissing == false) {
        return
      }

      // The page scrolls inside this element, not in the window.
      const scroller = place.current.closest('[role=main]')

      const observer = new IntersectionObserver(
        function noticeVisitor(entries) {
          const isNear = entries.some(function isInside(entry) {
            return entry.isIntersecting
          })

          if (isNear) {
            observer.disconnect()
            showSample()
          }
        },
        { root: scroller, rootMargin: NEAR },
      )

      async function showSample() {
        try {
          const loadedSample = await loadedSamples.load(href)

          setSample(function keepComponent() {
            return loadedSample
          })
        } catch (error) {
          // The picture stays, and the link around it still works.
          console.error({ error })
        }
      }

      observer.observe(place.current)

      return function stopWatching() {
        observer.disconnect()
      }
    },
    [href, isMissing],
  )

  if (Sample == null) {
    return (
      <SampleFrame>
        <div
          key="picture"
          data-testid="gallery-sample"
          ref={place}
          suppressHydrationWarning
          // biome-ignore lint/security/noDangerouslySetInnerHtml: always empty, so React keeps what the build drew.
          dangerouslySetInnerHTML={PICTURE_OF_THE_BUILD}
          style={samplePlace}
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

// React leaves what already stands in an element alone while this stays the
// same object.
const PICTURE_OF_THE_BUILD = { __html: '' }

const NEAR = '400px'

const samplePlace: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  width: '100%',
}
