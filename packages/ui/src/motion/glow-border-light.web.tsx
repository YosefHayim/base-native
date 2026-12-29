import { useEffect, useRef, useState } from 'react'
import { View, type ViewInstance } from 'react-native'
import { Path } from 'react-native-svg'

import {
  type GlowLightProps,
  type GlowLine,
  GlowSheet,
  listGlowLines,
} from './glow-border-strokes'

interface BrowserMovement {
  currentTime: number | null
  cancel: () => void
  pause: () => void
  play: () => void
}

interface MovableElement {
  animate: (
    looks: { strokeDashoffset: string }[],
    timing: { duration: number; iterations: number },
  ) => BrowserMovement
}

// The browser moves the light by itself, so React draws it only once. The place
// on the line is set around the drawing, and every line in it takes it over.
export function GlowLight({
  box,
  outline,
  color,
  thickness,
  milliseconds,
  isPaused,
}: GlowLightProps) {
  const frame = useRef<ViewInstance>(null)
  const passedShare = useRef(0)
  const [movement, setMovement] = useState<BrowserMovement | null>(null)

  useEffect(
    function runAround() {
      const element: unknown = frame.current

      if (isMovable(element) == false) {
        return
      }

      const newMovement = element.animate(
        [
          { strokeDashoffset: `${outline.length}px` },
          { strokeDashoffset: '0px' },
        ],
        { duration: milliseconds, iterations: Number.POSITIVE_INFINITY },
      )

      // A card that grows keeps its light where it is.
      newMovement.currentTime = passedShare.current * milliseconds
      setMovement(newMovement)

      return function stopRunning() {
        const passed = Number(newMovement.currentTime) % milliseconds

        passedShare.current = passed / milliseconds
        newMovement.cancel()
        setMovement(null)
      }
    },
    [milliseconds, outline.length],
  )

  useEffect(
    function restOrGoOn() {
      if (isPaused) {
        movement?.pause()
        return
      }

      movement?.play()
    },
    [isPaused, movement],
  )

  const lines = listGlowLines({
    length: outline.length,
    thickness,
    strokeCount: STROKE_COUNT,
  })

  return (
    <View ref={frame}>
      <GlowSheet box={box}>
        {lines.map(function drawLine({ id, stroke, width, opacity }: GlowLine) {
          return (
            <Path
              d={outline.path}
              fill="none"
              key={id}
              stroke={color}
              strokeDasharray={stroke.dashes}
              strokeOpacity={opacity}
              strokeWidth={width}
            />
          )
        })}
      </GlowSheet>
    </View>
  )
}

const STROKE_COUNT = 30

function isMovable(element: unknown): element is MovableElement {
  return (
    typeof element == 'object' &&
    element != null &&
    'animate' in element &&
    typeof element.animate == 'function'
  )
}
