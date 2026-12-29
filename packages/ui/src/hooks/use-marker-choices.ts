import { useRef, useState } from 'react'
import {
  type LayoutChangeEvent,
  type LayoutRectangle,
  Platform,
} from 'react-native'

import {
  findNearestFrame,
  type MarkerFrame,
  type MarkerGoal,
  readFrameCenter,
  readHeldGoal,
  readRestingGoal,
} from '../motion/moving-marker-shape'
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

// React Native Web hands over the element that it measured.
interface BrowserChoice {
  isConnected: boolean
  offsetLeft: number
  offsetTop: number
  offsetWidth: number
  offsetHeight: number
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
  // A browser doesn't say when choices move without a new size.
  measureAgain: () => void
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
  const browserChoices = useRef(new Map<string, BrowserChoice>())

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

  // The chosen one may be disabled, and the marker still lies on it.
  function followMarker(center: number) {
    const possibleFrames = frames.filter(function isPossible({ name }) {
      return name == value || disabledNames.current.has(name) == false
    })

    const nearestFrame = findNearestFrame(possibleFrames, center)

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
    const browserChoice = readBrowserChoice(event.nativeEvent)

    if (browserChoice != null) {
      browserChoices.current.set(name, browserChoice)
      measureAgain()
      return
    }

    const nextFrame = describeFrame(name, event.nativeEvent.layout)

    setFrames(function replaceFrame(currentFrames) {
      const otherFrames = currentFrames.filter(function hasOtherName(frame) {
        return frame.name != name
      })

      return [...otherFrames, nextFrame]
    })
  }

  // A browser only reports a choice whose size changed, not the ones that it
  // pushes along, as when the font arrives late. So all are measured together.
  function measureAgain() {
    if (Platform.OS != 'web') {
      return
    }

    const nextFrames: ChoiceFrame[] = []

    for (const [name, choice] of browserChoices.current) {
      if (choice.isConnected) {
        const nextFrame = describeFrame(name, {
          x: choice.offsetLeft,
          y: choice.offsetTop,
          width: choice.offsetWidth,
          height: choice.offsetHeight,
        })

        nextFrames.push(nextFrame)
      }
    }

    setFrames(nextFrames)
  }

  function describeFrame(
    name: string,
    { x, y, width, height }: LayoutRectangle,
  ): ChoiceFrame {
    if (isInColumn) {
      return { name, left: y, width: height, height: width }
    }

    const shownWidth = markerWidth ?? width
    const left = x + (width - shownWidth) / 2

    return { name, left, width: shownWidth, height }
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
    measureAgain,
    touches,
    readChoiceEvents,
  }
}

function readBrowserChoice(measured: object): BrowserChoice | null {
  if (Platform.OS != 'web' || 'target' in measured == false) {
    return null
  }

  if (isBrowserChoice(measured.target)) {
    return measured.target
  }

  return null
}

function isBrowserChoice(target: unknown): target is BrowserChoice {
  return typeof target == 'object' && target != null && 'offsetLeft' in target
}
