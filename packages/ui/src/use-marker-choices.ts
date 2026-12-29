import { useRef, useState } from 'react'
import { type LayoutChangeEvent, Platform } from 'react-native'

import {
  findNearestFrame,
  type MarkerFrame,
  type MarkerGoal,
  readFrameCenter,
  readHeldGoal,
  readRestingGoal,
} from './moving-marker-shape'
import { useMarkerDrag } from './use-marker-drag'

interface MarkerChoicesSettings {
  value: string | null
  onChoose: (name: string) => void
  // A narrower marker in the middle of its choice, as on a tab bar.
  markerWidth?: number
  // The choices stand below each other, so left and width mean top and height.
  isInColumn?: boolean
}

interface ChoiceFrame extends MarkerFrame {
  name: string
  height: number
}

export interface MarkerChoices {
  // Nothing until the chosen one has been measured.
  goal: MarkerGoal | null
  // How tall the chosen one is.
  thickness: number
  // The choice under the marker, also on the way and while a finger carries it.
  shownValue: string | null
  // Nothing until this one has been measured.
  readFrame: (name: string) => MarkerFrame | undefined
  followMarker: (center: number) => void
  rememberDisabled: (name: string, isDisabled: boolean) => void
  touches: ReturnType<typeof useMarkerDrag>['touches']
  readChoiceEvents: (name: string) => ChoiceEvents
}

interface ChoiceEvents {
  onLayout: (event: LayoutChangeEvent) => void
  onStartShouldSetResponderCapture: () => boolean
  onPressIn: () => void
  onPressOut: () => void
  onPress: () => void
}

export function useMarkerChoices({
  value,
  onChoose,
  markerWidth,
  isInColumn = false,
}: MarkerChoicesSettings): MarkerChoices {
  const [frames, setFrames] = useState<readonly ChoiceFrame[]>([])
  const [isPressed, setIsPressed] = useState(false)
  const [passedName, setPassedName] = useState<string | null>(null)
  const touchedName = useRef<string | null>(null)
  const disabledNames = useRef(new Set<string>())

  const { heldCenter, hasJustDropped, touches } = useMarkerDrag({
    readStartCenter: readTouchedCenter,
    onDrop: chooseNearest,
  })
  const chosenFrame = findFrame(value)

  function findFrame(name: string | null) {
    return frames.find(function hasName(frame) {
      return frame.name == name
    })
  }

  function findNearestEnabled(center: number) {
    const enabledFrames = frames.filter(function isEnabled(frame) {
      return disabledNames.current.has(frame.name) == false
    })

    return findNearestFrame(enabledFrames, center)
  }

  // Taken beside the marker, it comes to the finger first.
  function readTouchedCenter() {
    const touchedFrame = findFrame(touchedName.current)

    if (touchedFrame == null || chosenFrame == null) {
      return null
    }

    return readFrameCenter(touchedFrame)
  }

  function chooseNearest(center: number) {
    const nearestFrame = findNearestEnabled(center)

    if (nearestFrame != null && nearestFrame.name != value) {
      onChoose(nearestFrame.name)
    }
  }

  function followMarker(center: number) {
    const nearestFrame = findNearestEnabled(center)

    if (nearestFrame != null) {
      setPassedName(nearestFrame.name)
    }
  }

  function rememberDisabled(name: string, isDisabled: boolean) {
    if (isDisabled) {
      disabledNames.current.add(name)
      return
    }

    disabledNames.current.delete(name)
  }

  function rememberFrame(name: string, event: LayoutChangeEvent) {
    const { x, y, width, height } = event.nativeEvent.layout

    if (isInColumn) {
      setFrames(function placeFrame(currentFrames) {
        return replaceFrame(currentFrames, {
          name,
          left: y,
          width: height,
          height: width,
        })
      })
      return
    }

    const shownWidth = markerWidth ?? width
    const left = x + (width - shownWidth) / 2

    setFrames(function placeFrame(currentFrames) {
      return replaceFrame(currentFrames, {
        name,
        left,
        width: shownWidth,
        height,
      })
    })
  }

  function pickGoal() {
    if (chosenFrame == null) {
      return null
    }

    if (heldCenter != null) {
      return readHeldGoal({ center: heldCenter, frames })
    }

    return readRestingGoal(chosenFrame, isPressed)
  }

  function readChoiceEvents(name: string): ChoiceEvents {
    return {
      onLayout: function rememberChoiceFrame(event) {
        rememberFrame(name, event)
      },
      onStartShouldSetResponderCapture: function rememberTouchedName() {
        touchedName.current = name

        return false
      },
      onPressIn: function liftMarker() {
        setIsPressed(true)
      },
      onPressOut: function lowerMarker() {
        setIsPressed(false)
      },
      onPress: function chooseName() {
        if (hasJustDropped()) {
          return
        }

        onChoose(name)
      },
    }
  }

  return {
    goal: pickGoal(),
    thickness: chosenFrame?.height ?? 0,
    shownValue: passedName ?? value,
    readFrame: findFrame,
    followMarker,
    rememberDisabled,
    touches,
    readChoiceEvents,
  }
}

function replaceFrame(
  frames: readonly ChoiceFrame[],
  nextFrame: ChoiceFrame,
): ChoiceFrame[] {
  const oldFrame = frames.find(function hasSameName(frame) {
    return frame.name == nextFrame.name
  })

  const otherFrames = frames.filter(function hasOtherName(frame) {
    return frame.name != nextFrame.name
  })

  // A browser only reports a choice whose size changed, not the ones after it
  // that it pushes along. This happens when the font arrives late.
  if (oldFrame == null || Platform.OS != 'web') {
    return [...otherFrames, nextFrame]
  }

  const pushedBy = nextFrame.width - oldFrame.width

  const pushedFrames = otherFrames.map(function pushFrame(frame) {
    if (frame.left < oldFrame.left) {
      return frame
    }

    return { ...frame, left: frame.left + pushedBy }
  })

  return [...pushedFrames, nextFrame]
}
