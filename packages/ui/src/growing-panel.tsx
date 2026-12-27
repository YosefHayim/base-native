import {
  type ReactNode,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type LayoutChangeEvent,
  type StyleProp,
  StyleSheet,
  View,
  type ViewInstance,
  type ViewProps,
  type ViewStyle,
} from 'react-native'

import {
  createRestingGrowth,
  type GrowingPose,
  isGrowthStill,
  moveGrowth,
  readPanelPicture,
  type ShapeFrame,
} from './growing-shape'
import { clearShrinkingPicture, shrinkPicture } from './shrinking-picture'
import type { Theme } from './theme'
import { prepareLooks, useLooks } from './theme-provider'
import { useMovingPose } from './use-moving-pose'
import { useReducedMotion } from './use-reduced-motion'
import { useMarkerStrength } from './use-selection-motion'

interface GrowingPanelProps extends ViewProps {
  children: ReactNode
  // What opened the panel, measured in the window like the panel's own place.
  from: ShapeFrame
  place: PanelPlace
  // On a phone the panel stays in its window for a moment and shrinks there.
  isClosing: boolean
  // The panel's own look. It comes after the place, so an app can move it.
  style: StyleProp<ViewStyle>
}

interface PanelPlace {
  left: number
  top: number
}

// Grows out of what opened it, and is then an ordinary panel. Closed, it is gone
// at once. In a browser a picture of it shrinks back.
export function GrowingPanel({
  children,
  from,
  place,
  style,
  isClosing,
  onLayout,
  ...panel
}: GrowingPanelProps) {
  const looks = useLooks(describeLooks)
  const strength = useMarkerStrength()
  const roomNode = useRef<ViewInstance>(null)
  const panelNode = useRef<ViewInstance>(null)
  const [box, setBox] = useState<ShapeFrame | null>(null)
  const goal = pickGrowthGoal(box, isClosing)

  const isMotionReduced = useReducedMotion()

  const pose = useMovingPose<GrowingPose>({
    restingPose: createRestingGrowth(goal),
    movePose: function growPanel(frame) {
      return moveGrowth({ ...frame, goal, strength })
    },
    isStill: function isGrown(shownPose) {
      return isGrowthStill(shownPose, goal)
    },
  })

  const isGrown = isGrowthStill(pose, 1)

  function measureBox() {
    const room = roomNode.current?.getBoundingClientRect()
    const panelBox = panelNode.current?.getBoundingClientRect()

    if (room == null || panelBox == null) {
      return
    }

    // The place can still change once the app knows how large the panel is.
    // Rounded up, or a missing part of a pixel would break the longest line.
    setBox({
      left: panelBox.left - room.left - place.left,
      top: panelBox.top - room.top - place.top,
      width: Math.ceil(panelBox.width),
      height: Math.ceil(panelBox.height),
    })
  }

  // Measured before the first picture, so the panel starts to grow at once.
  const measureFirst = useEffectEvent(measureBox)

  useLayoutEffect(function measureBeforeFirstPicture() {
    measureFirst()
  }, [])

  const leavePicture = useEffectEvent(function leavePicture() {
    if (box == null || isMotionReduced) {
      return
    }

    shrinkPicture({
      panel: panelNode.current,
      isGrown,
      from,
      to: placeBox(box, place),
      pose,
    })
  })

  useLayoutEffect(function shrinkWhenClosed() {
    clearShrinkingPicture()

    return function shrinkAfterClosing() {
      leavePicture()
    }
  }, [])

  function rememberBox(event: LayoutChangeEvent) {
    if (box == null || isGrown) {
      measureBox()
    }

    onLayout?.(event)
  }

  // Before and after growing, the panel stands in a room as large as the window,
  // with its own look and place. So the app's style does what it always did.
  function pickLooks() {
    const standingPanel = [looks.standing, place, style]

    if (box == null) {
      return { room: [looks.room, looks.unmeasured], panel: standingPanel }
    }

    if (isGrown) {
      return { room: looks.room, panel: standingPanel }
    }

    return pickGrowingLooks(placeBox(box, place))
  }

  function pickGrowingLooks(to: ShapeFrame) {
    const plate = pickPlateLook(style)
    const picture = readPanelPicture({
      from,
      to,
      pose,
      borderWidth: plate.borderWidth,
    })

    return {
      room: [
        looks.standing,
        looks.cutting,
        plate,
        picture.plateFrame,
        { opacity: picture.plateShare },
      ],
      panel: [
        style,
        looks.carried,
        picture.wordsPlace,
        keepSize(to),
        { opacity: picture.wordsShare },
      ],
    }
  }

  const shownLooks = pickLooks()

  return (
    <View
      accessibilityElementsHidden={isClosing}
      importantForAccessibility={pickReading(isClosing)}
      pointerEvents={pickTouches(isClosing)}
      ref={roomNode}
      style={shownLooks.room}
    >
      <View
        {...panel}
        onLayout={rememberBox}
        ref={panelNode}
        style={shownLooks.panel}
      >
        {children}
      </View>
    </View>
  )
}

function pickReading(isClosing: boolean) {
  if (isClosing) {
    return 'no-hide-descendants'
  }

  return 'auto'
}

function pickTouches(isClosing: boolean) {
  if (isClosing) {
    return 'none'
  }

  return 'box-none'
}

function placeBox(box: ShapeFrame, place: PanelPlace): ShapeFrame {
  return { ...box, left: place.left + box.left, top: place.top + box.top }
}

// A width in percent would now be a part of the plate instead of the window.
function keepSize({ width, height }: ShapeFrame): ViewStyle {
  return {
    width,
    minWidth: width,
    maxWidth: width,
    height,
    minHeight: height,
    maxHeight: height,
  }
}

// It starts a little open, so the very first picture already answers the press.
const FIRST_PICTURE = 0.05

function pickGrowthGoal(box: ShapeFrame | null, isClosing: boolean): number {
  if (isClosing) {
    return 0
  }

  if (box == null) {
    return FIRST_PICTURE
  }

  return 1
}

function pickPlateLook(style: StyleProp<ViewStyle>) {
  const panelLook = StyleSheet.flatten(style) ?? {}

  return {
    backgroundColor: panelLook.backgroundColor,
    borderColor: panelLook.borderColor,
    borderCurve: panelLook.borderCurve,
    borderRadius: panelLook.borderRadius,
    borderWidth: panelLook.borderWidth ?? 0,
    boxShadow: panelLook.boxShadow,
  }
}

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    room: {
      ...StyleSheet.absoluteFill,
      zIndex: 1,
    },
    standing: {
      position: 'absolute',
      zIndex: 1,
    },
    unmeasured: {
      opacity: 0,
    },
    cutting: {
      overflow: 'hidden',
    },
    // The measured place already holds the app's margins and moves.
    carried: {
      position: 'absolute',
      marginTop: 0,
      marginBottom: 0,
      marginLeft: 0,
      marginRight: 0,
      marginStart: 0,
      marginEnd: 0,
      right: 'auto',
      bottom: 'auto',
      start: 'auto',
      end: 'auto',
      transform: [],
      borderColor: theme.transparent,
      backgroundColor: theme.transparent,
      boxShadow: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
