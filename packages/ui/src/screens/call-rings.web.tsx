import { useEffect, useRef } from 'react'
import { StyleSheet, View, type ViewInstance } from 'react-native'
import { useReducedMotion } from '../hooks/use-reduced-motion'
import type { CallRingsProps } from './call-rings'
import {
  RING_GROWTH,
  RING_MILLISECONDS,
  RING_NUMBERS,
  RING_OPACITY,
} from './call-rings-plan'

interface RingMovement {
  duration: number
  delay: number
  easing: string
  iterations: number
}

interface BrowserElement {
  animate: (
    styles: Record<string, string | number>[],
    movement: RingMovement,
  ) => { cancel: () => void }
}

export function CallRings(props: CallRingsProps) {
  return RING_NUMBERS.map(function showRing(ringNumber) {
    return <CallRing key={ringNumber} ringNumber={ringNumber} {...props} />
  })
}

interface CallRingProps extends CallRingsProps {
  ringNumber: number
}

// The browser moves the rings by itself, so React draws them only once.
function CallRing({ ringNumber, side, color, style }: CallRingProps) {
  const isMotionReduced = useReducedMotion()
  const ring = useRef<ViewInstance>(null)

  useEffect(
    function keepRinging() {
      const element: object | null = ring.current

      if (isMotionReduced || element == null || canMove(element) == false) {
        return undefined
      }

      const ringing = element.animate(
        [
          { opacity: RING_OPACITY, transform: 'scale(1)' },
          { opacity: 0, transform: `scale(${RING_GROWTH})` },
        ],
        {
          duration: RING_MILLISECONDS,
          delay: (ringNumber * RING_MILLISECONDS) / RING_NUMBERS.length,
          easing: 'cubic-bezier(0.2, 0.6, 0.4, 1)',
          iterations: Number.POSITIVE_INFINITY,
        },
      )

      return function stopRinging() {
        ringing.cancel()
      }
    },
    [isMotionReduced, ringNumber],
  )

  return (
    <View
      aria-hidden={true}
      ref={ring}
      style={[
        styles.ring,
        {
          width: side,
          height: side,
          borderRadius: side / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  )
}

function canMove(element: object): element is BrowserElement {
  return 'animate' in element && typeof element.animate == 'function'
}

const styles = StyleSheet.create({
  ring: {
    position: 'absolute',
    opacity: 0,
    pointerEvents: 'none',
  },
})
