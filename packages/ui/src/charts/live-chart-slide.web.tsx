import { type ComponentRef, useLayoutEffect, useRef } from 'react'
import { View } from 'react-native'
import { mixNumbers } from '../hooks/use-glide'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import type { SlideProps } from './live-chart-slide'

interface Place {
  across: number
  down: number
}

interface BrowserMovement {
  currentTime: number | null
  cancel: () => void
}

interface SlidingElement {
  animate: (
    keyframes: { transform: string }[],
    timing: { duration: number },
  ) => BrowserMovement
}

interface RunningSlide {
  from: Place
  to: Place
  milliseconds: number
  movement: BrowserMovement
}

// The browser moves it by itself between two values. Animated would draw every
// one of these frames with React here.
export function LiveChartSlide({
  children,
  across,
  down,
  milliseconds,
  style,
}: SlideProps) {
  const isMotionReduced = useReducedMotion()
  const viewRef = useRef<ComponentRef<typeof View>>(null)
  const restingPlace = useRef<Place>({ across, down })
  const runningSlide = useRef<RunningSlide | null>(null)

  useLayoutEffect(
    function slideOn() {
      const element: unknown = viewRef.current
      const from = readPlaceNow(runningSlide.current, restingPlace.current)
      const to = { across, down }

      runningSlide.current?.movement.cancel()
      runningSlide.current = null
      restingPlace.current = to

      if (isMotionReduced || milliseconds == 0 || canSlide(element) == false) {
        return
      }

      const movement = element.animate(
        [{ transform: writePlace(from) }, { transform: writePlace(to) }],
        { duration: milliseconds },
      )

      runningSlide.current = { from, to, milliseconds, movement }
    },
    [across, down, isMotionReduced, milliseconds],
  )

  return (
    <View
      ref={viewRef}
      style={[style, { transform: writePlace({ across, down }) }]}
    >
      {children}
    </View>
  )
}

function readPlaceNow(slide: RunningSlide | null, restingPlace: Place): Place {
  // A slide that has ended has no time any more.
  if (slide == null || slide.movement.currentTime == null) {
    return restingPlace
  }

  const share = Math.min(1, slide.movement.currentTime / slide.milliseconds)

  return {
    across: mixNumbers({
      from: slide.from.across,
      to: slide.to.across,
      share,
    }),
    down: mixNumbers({ from: slide.from.down, to: slide.to.down, share }),
  }
}

function writePlace({ across, down }: Place): string {
  return `translateX(${across}px) translateY(${down}px)`
}

function canSlide(element: unknown): element is SlidingElement {
  return (
    typeof element == 'object' &&
    element != null &&
    'animate' in element &&
    typeof element.animate == 'function'
  )
}
