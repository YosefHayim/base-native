import { useMemo, useRef, useState } from 'react'

import { useReducedMotion } from '../hooks/use-reduced-motion'
import { type FrameTime, useVisibleFrames } from '../hooks/use-visible-frames'
import { DRAWING_SIDES, type DrawingProps } from './voice-drawing'
import { limitLevel, type VoiceOrbState } from './voice-orb-motion'

export interface SceneMoment extends FrameTime {
  state: VoiceOrbState
  // How loud the voice is, from 0 to 1. It is 0 while nobody speaks.
  level: number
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
