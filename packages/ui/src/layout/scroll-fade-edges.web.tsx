import { useLayoutEffect, useRef } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'

import type { ScrollFadeEdgesProps } from './scroll-fade-edges'
import {
  readFadeStrength,
  readHiddenLengths,
  writeFadeMask,
} from './scroll-fade-rules'

interface MaskedElement {
  style: { maskImage: string }
}

// A browser makes the content itself see-through, so any background shows
// through it, also a photo. The colors are only for phones.
export function ScrollFadeEdges({
  children,
  scrolled,
  contentLength,
  windowLength,
  orientation,
  countsBackwards,
  fadeSize,
  faded,
}: ScrollFadeEdgesProps) {
  const maskedRef = useRef<ViewInstance>(null)
  const { first: isFirstFaded, last: isLastFaded } = faded

  // Written on the element itself, so a scroll never draws the list again.
  useLayoutEffect(
    function fadeWithTheScroll() {
      const masked: unknown = maskedRef.current

      if (isMaskedElement(masked) == false) {
        return
      }

      const { style } = masked
      let lastMask = ''

      function showFade({ value }: { value: number }) {
        const hidden = readHiddenLengths({
          contentLength,
          windowLength,
          scrolled: value,
          countsBackwards,
        })
        const strength = { first: 0, last: 0 }

        if (isFirstFaded) {
          strength.first = readFadeStrength(hidden.first, fadeSize)
        }

        if (isLastFaded) {
          strength.last = readFadeStrength(hidden.last, fadeSize)
        }

        const mask = writeFadeMask({ orientation, strength, fadeSize })

        if (mask != lastMask) {
          lastMask = mask
          style.maskImage = mask
        }
      }

      const listener = scrolled.addListener(showFade)

      scrolled.stopAnimation(function showFirstFade(value) {
        showFade({ value })
      })

      return function stopFading() {
        scrolled.removeListener(listener)
      }
    },
    [
      contentLength,
      countsBackwards,
      fadeSize,
      isFirstFaded,
      isLastFaded,
      orientation,
      scrolled,
      windowLength,
    ],
  )

  return (
    <View ref={maskedRef} style={styles.masked}>
      {children}
    </View>
  )
}

function isMaskedElement(element: unknown): element is MaskedElement {
  return typeof element == 'object' && element != null && 'style' in element
}

const styles = StyleSheet.create({
  masked: {
    flexShrink: 1,
    flexGrow: 1,
    minHeight: 0,
  },
})
