import {
  type ComponentRef,
  type RefObject,
  useEffect,
  useRef,
  useState,
} from 'react'
import { AppState, Dimensions, type View } from 'react-native'

// The place on the screen that a drawing fills.
type DrawingArea = RefObject<ComponentRef<typeof View> | null>

export interface FrameTime {
  // Since the drawing began, and since the frame before.
  seconds: number
  step: number
}

interface ScreenBox {
  left: number
  top: number
  width: number
  height: number
}

interface ScreenSize {
  width: number
  height: number
}

// A screen that draws 120 times a second gets every second frame.
const SHORTEST_FRAME_MILLISECONDS = 10
const LONGEST_FRAME_SECONDS = 0.05
const LOOK_AGAIN_MILLISECONDS = 400

// Calls back on every frame, but only while the drawing can be seen: motion is
// wanted, the app is open and the drawing is on the screen.
export function useVisibleFrames(
  area: DrawingArea,
  isMotionWanted: boolean,
  drawFrame: (time: FrameTime) => void,
) {
  const latestDrawFrame = useRef(drawFrame)
  const isInView = useInView(area, isMotionWanted)
  const isAppOpen = useAppOpen()
  const seconds = useRef(0)
  const isRunning = isMotionWanted && isInView && isAppOpen

  useEffect(function keepLatestDrawFrame() {
    latestDrawFrame.current = drawFrame
  })

  useEffect(
    function runFrames() {
      if (isRunning == false) {
        return
      }

      let lastFrameTime: number | null = null
      let nextFrame = requestAnimationFrame(playFrame)

      function playFrame(frameTime: number) {
        nextFrame = requestAnimationFrame(playFrame)

        const milliseconds = frameTime - (lastFrameTime ?? frameTime - 16)

        if (milliseconds < SHORTEST_FRAME_MILLISECONDS) {
          return
        }

        // After a long wait it goes on from where it was, without a jump.
        const step = Math.min(milliseconds / 1000, LONGEST_FRAME_SECONDS)

        lastFrameTime = frameTime
        seconds.current += step
        latestDrawFrame.current({ seconds: seconds.current, step })
      }

      return function stopFrames() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isRunning],
  )
}

function useAppOpen(): boolean {
  const [isOpen, setIsOpen] = useState(function readApp() {
    return AppState.currentState != 'background'
  })

  useEffect(function followApp() {
    const subscription = AppState.addEventListener(
      'change',
      function rememberApp(appState) {
        setIsOpen(appState != 'background')
      },
    )

    return function stopFollowing() {
      subscription.remove()
    }
  }, [])

  return isOpen
}

// React Native has no event for scrolling out of sight, so it looks now and then.
function useInView(area: DrawingArea, isLooking: boolean): boolean {
  const [isInView, setIsInView] = useState(true)

  useEffect(
    function lookNowAndThen() {
      if (isLooking == false) {
        return
      }

      function look() {
        area.current?.measureInWindow(
          function rememberPlace(left, top, width, height) {
            const box = { left, top, width, height }

            setIsInView(isOnScreen(box, Dimensions.get('window')))
          },
        )
      }

      const timer = setInterval(look, LOOK_AGAIN_MILLISECONDS)

      return function stopLooking() {
        clearInterval(timer)
      }
    },
    [area, isLooking],
  )

  return isInView
}

// A drawing on a closed screen has no size.
export function isOnScreen(box: ScreenBox, screen: ScreenSize): boolean {
  const hasSize = box.width > 0 && box.height > 0
  const isInWidth = box.left < screen.width && box.left + box.width > 0
  const isInHeight = box.top < screen.height && box.top + box.height > 0

  return hasSize && isInWidth && isInHeight
}
