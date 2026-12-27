import { type ComponentRef, useEffect, useRef, useState } from 'react'
import { View } from 'react-native'

import {
  completeStop,
  type EndlessMoveProps,
  MOVE_CURVES,
  type MoveCurve,
  type MoveStop,
  namesOpacity,
  namesTransform,
  readRoundMilliseconds,
} from './endless-move-stops'

interface MoveKeyframe {
  offset: number
  easing: string
  opacity?: number
  transform?: string
}

interface BrowserMovement {
  currentTime: number | null
  cancel: () => void
  pause: () => void
  play: () => void
}

interface MovableElement {
  animate: (
    keyframes: MoveKeyframe[],
    timing: { duration: number; iterations: number },
  ) => BrowserMovement
}

// The browser moves it by itself. Animated draws every frame with React here,
// and React puts off the rest of its work for each of those frames.
export function EndlessMove({
  children,
  stops,
  isPaused = false,
  style,
}: EndlessMoveProps) {
  const viewRef = useRef<ComponentRef<typeof View>>(null)
  const [movement, setMovement] = useState<BrowserMovement | null>(null)
  const passedShare = useRef(0)

  useEffect(
    function moveInTheBrowser() {
      const element: unknown = viewRef.current

      if (stops.length == 1 || isMovable(element) == false) {
        passedShare.current = 0
        return
      }

      const duration = readRoundMilliseconds(stops)
      const newMovement = element.animate(listKeyframes(stops), {
        duration,
        iterations: Number.POSITIVE_INFINITY,
      })

      // New stops go on from the same place in the round.
      newMovement.currentTime = passedShare.current * duration
      setMovement(newMovement)

      return function stopMoving() {
        const passedMilliseconds = Number(newMovement.currentTime) % duration

        passedShare.current = passedMilliseconds / duration
        newMovement.cancel()
        setMovement(null)
      }
    },
    [stops],
  )

  useEffect(
    function holdOrGoOn() {
      if (isPaused) {
        movement?.pause()
        return
      }

      movement?.play()
    },
    [isPaused, movement],
  )

  const [firstStop = {}] = stops

  return (
    <View ref={viewRef} style={[style, describeStop(firstStop, stops)]}>
      {children}
    </View>
  )
}

function listKeyframes(stops: readonly MoveStop[]): MoveKeyframe[] {
  const roundMilliseconds = readRoundMilliseconds(stops)
  let passedMilliseconds = 0

  return stops.map(function describeKeyframe(stop, stopIndex) {
    // A browser reads the curve where a way starts, a stop has it where it ends.
    const nextStop = stops[stopIndex + 1]

    passedMilliseconds += stop.milliseconds ?? 0

    return {
      ...describeStop(stop, stops),
      offset: passedMilliseconds / roundMilliseconds,
      easing: writeCurve(nextStop?.curve ?? 'linear'),
    }
  })
}

function writeCurve(curve: MoveCurve) {
  return `cubic-bezier(${MOVE_CURVES[curve].join(', ')})`
}

function describeStop(stop: MoveStop, stops: readonly MoveStop[]) {
  const { opacity, translateX, translateXPercent, rotateDegrees, scale } =
    completeStop(stop)

  const transform = [
    `translateX(${translateX}px)`,
    `translateX(${translateXPercent}%)`,
    `rotate(${rotateDegrees}deg)`,
    `scale(${scale})`,
  ].join(' ')

  return {
    ...(stops.some(namesOpacity) && { opacity }),
    ...(stops.some(namesTransform) && { transform }),
  }
}

function isMovable(element: unknown): element is MovableElement {
  return (
    typeof element == 'object' &&
    element != null &&
    'animate' in element &&
    typeof element.animate == 'function'
  )
}
