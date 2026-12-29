import { useEffect, useMemo, useRef, useState } from 'react'
import { AppState, Dimensions } from 'react-native'

import { useReducedMotion } from '../hooks/use-reduced-motion'
import {
  DRAWING_SIDES,
  type DrawingArea,
  type DrawingProps,
} from './voice-drawing'
import { limitLevel, type VoiceOrbState } from './voice-orb-motion'

export interface SceneMoment {
  state: VoiceOrbState
  // How loud the voice is, from 0 to 1. It is 0 while nobody speaks.
  level: number
  // Since the drawing began, and since the frame before.
  seconds: number
  step: number
}

// A drawing that moves in JavaScript. The scene holds where every part is, and
// the picture holds the finished path texts for the screen.
export interface LivingDrawing<Scene, Picture> {
  // A complete picture of that state. With less motion it is all that shows.
  createScene: (state: VoiceOrbState) => Scene
  // Changes the scene in place, because a new one each frame costs too much.
  moveScene: (scene: Scene, moment: SceneMoment) => void
  // The side is the width on the screen, for lines that keep their weight.
  drawScene: (scene: Scene, side: number) => Picture
}

interface LevelStep {
  level: number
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
const FOLLOW_SECONDS = 0.05

export function useLivingPicture<Scene, Picture>(
  drawing: LivingDrawing<Scene, Picture>,
  { state, level, size, area }: DrawingProps,
): Picture {
  const isMotionReduced = useReducedMotion()
  const side = DRAWING_SIDES[size]
  const scene = useRef<Scene | null>(null)
  const heardLevel = useRef(0)
  const [picture, setPicture] = useState(function drawFirstPicture() {
    return drawing.drawScene(drawing.createScene(state), side)
  })

  const stillPicture = useMemo(
    function drawStillPicture() {
      if (isMotionReduced == false) {
        return null
      }

      return drawing.drawScene(drawing.createScene(state), side)
    },
    [drawing, isMotionReduced, side, state],
  )

  useVisibleFrames(area, isMotionReduced == false, function moveAndDraw(time) {
    if (scene.current == null) {
      scene.current = drawing.createScene(state)
    }

    heardLevel.current = followLevel(heardLevel.current, {
      level: pickVoiceLevel(state, level),
      step: time.step,
    })

    drawing.moveScene(scene.current, {
      ...time,
      state,
      level: heardLevel.current,
    })

    setPicture(drawing.drawScene(scene.current, side))
  })

  return stillPicture ?? picture
}

interface FrameTime {
  seconds: number
  step: number
}

// Calls back on every frame, but only while the drawing can be seen: motion is
// wanted, the app is open and the drawing is on the screen.
function useVisibleFrames(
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

export function pickVoiceLevel(state: VoiceOrbState, level: number): number {
  if (state == 'listening' || state == 'speaking') {
    return limitLevel(level)
  }

  return 0
}

// An app sends a new level a few times a second. This fills in the frames between.
export function followLevel(
  heardLevel: number,
  { level, step }: LevelStep,
): number {
  const share = 1 - Math.exp(-step / FOLLOW_SECONDS)

  return heardLevel + (level - heardLevel) * share
}
