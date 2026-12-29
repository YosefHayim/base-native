import { type RefObject, useEffect, useRef, useState } from 'react'
import { Animated, Dimensions, Easing, type ViewInstance } from 'react-native'

import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { useReducedMotion } from '../hooks/use-reduced-motion'

const SHORTEST_PAUSE = 2300
const LONGEST_PAUSE = 6500
const CLOSE_MILLISECONDS = 70
const OPEN_MILLISECONDS = 110

interface Blinking {
  // Goes on the face. It tells whether somebody can see it.
  face: RefObject<ViewInstance | null>
  // How far the lids are down, from 0 to 1.
  closedness: Animated.Value
  // The lids are only drawn when the first blink is near.
  hasLids: boolean
}

// Every look blinks with this, and draws its own lids.
export function useBlinking(): Blinking {
  const isMotionReduced = useReducedMotion()
  const face = useRef<ViewInstance>(null)
  const [hasLids, setHasLids] = useState(false)
  const closedness = useAnimatedValue(0)

  useEffect(
    function blinkNowAndThen() {
      if (isMotionReduced) {
        return undefined
      }

      const stopBlinking = blinkWhileInView({
        findIsInView(answer) {
          face.current?.measureInWindow(
            function compareWithWindow(left, top, width, height) {
              const place = { left, top, width, height }

              answer(isInWindow(place, Dimensions.get('window')))
            },
          )
        },
        drawLids() {
          setHasLids(true)
        },
        blink() {
          const blinking = Animated.sequence([
            moveLids(closedness, 1, CLOSE_MILLISECONDS),
            Animated.delay(CLOSE_MILLISECONDS),
            moveLids(closedness, 0, OPEN_MILLISECONDS),
          ])

          blinking.start()
        },
      })

      return function openEyes() {
        stopBlinking()
        closedness.setValue(0)
      }
    },
    [isMotionReduced, closedness],
  )

  return { face, closedness, hasLids }
}

interface WindowSize {
  width: number
  height: number
}

interface FacePlace extends WindowSize {
  left: number
  top: number
}

// A list scrolls up and down, a row of stories sideways.
export function isInWindow(face: FacePlace, screen: WindowSize): boolean {
  const isBetweenTopAndBottom =
    face.top + face.height > 0 && face.top < screen.height
  const isBetweenTheSides =
    face.left + face.width > 0 && face.left < screen.width

  return isBetweenTopAndBottom && isBetweenTheSides
}

function moveLids(
  closedness: Animated.Value,
  toValue: number,
  duration: number,
) {
  return Animated.timing(closedness, {
    toValue,
    duration,
    easing: Easing.inOut(Easing.sin),
    useNativeDriver: canUseNativeDriver(),
  })
}

interface BlinkingFace {
  findIsInView: (answer: (isInView: boolean) => void) => void
  // Called once, a pause before the first blink.
  drawLids: () => void
  blink: () => void
}

// A list keeps many rows ready that nobody sees. Those people don't blink, and
// their closed eyes aren't even drawn, so scrolling past them costs less.
export function blinkWhileInView(face: BlinkingFace): () => void {
  let hasLids = false
  let isOver = false
  let nextBlink = setTimeout(blinkIfSeen, pickPause())

  function blinkIfSeen() {
    nextBlink = setTimeout(blinkIfSeen, pickPause())

    face.findIsInView(function act(isInView) {
      if (isInView == false || isOver) {
        return
      }

      if (hasLids) {
        face.blink()

        return
      }

      hasLids = true
      face.drawLids()
    })
  }

  return function stop() {
    isOver = true
    clearTimeout(nextBlink)
  }
}

// Uneven pauses, so people in a list never blink together.
function pickPause(): number {
  return SHORTEST_PAUSE + Math.random() * (LONGEST_PAUSE - SHORTEST_PAUSE)
}
