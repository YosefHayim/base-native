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
  readFade,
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
  // The panel's own look, without its place.
  style: StyleProp<ViewStyle>
}

interface PanelPlace {
  left: number
  top: number
}

interface PanelSize {
  width: number
  height: number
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
  const panelNode = useRef<ViewInstance>(null)
  const [size, setSize] = useState<PanelSize | null>(null)
  const goal = pickGrowthGoal(size, isClosing)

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

  // Measured before the first picture, so the panel starts to grow at once.
  useLayoutEffect(function measureBeforeFirstPicture() {
    measurePanel(panelNode.current, setSize)
  }, [])

  const leavePicture = useEffectEvent(function leavePicture() {
    if (size == null || isMotionReduced || strength == 'classic') {
      return
    }

    shrinkPicture({
      panel: panelNode.current,
      isGrown: isGrowthStill(pose, 1),
      from,
      to: { ...place, ...size },
      pose,
    })
  })

  useLayoutEffect(function shrinkWhenClosed() {
    clearShrinkingPicture()

    return function shrinkAfterClosing() {
      leavePicture()
    }
  }, [])

  function rememberSize(event: LayoutChangeEvent) {
    measurePanel(panelNode.current, setSize)
    onLayout?.(event)
  }

  function pickLooks() {
    if (size == null) {
      return { place: [looks.place, looks.unmeasured, place], panel: style }
    }

    if (isGrowthStill(pose, 1)) {
      return { place: [looks.place, place], panel: style }
    }

    if (strength == 'classic') {
      const opacity = readFade({
        share: pose.across.at,
        startsAt: 0,
        endsAt: 1,
      })

      return { place: [looks.place, place, { opacity }], panel: style }
    }

    return pickGrowingLooks(size)
  }

  function pickGrowingLooks({ width, height }: PanelSize) {
    const plate = pickPlateLook(style)
    const picture = readPanelPicture({
      from,
      to: { ...place, width, height },
      pose,
      borderWidth: plate.borderWidth,
    })

    return {
      place: [
        looks.place,
        looks.cutting,
        plate,
        picture.plateFrame,
        { opacity: picture.plateShare },
      ],
      panel: [
        style,
        looks.carried,
        picture.wordsPlace,
        { width, height, opacity: picture.wordsShare },
      ],
    }
  }

  const shownLooks = pickLooks()

  return (
    <View
      accessibilityElementsHidden={isClosing}
      importantForAccessibility={pickReading(isClosing)}
      pointerEvents={pickTouches(isClosing)}
      style={shownLooks.place}
    >
      <View
        {...panel}
        onLayout={rememberSize}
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

  return 'auto'
}

// It starts a little open, so the very first picture already answers the press.
const FIRST_PICTURE = 0.05

function pickGrowthGoal(size: PanelSize | null, isClosing: boolean): number {
  if (isClosing) {
    return 0
  }

  if (size == null) {
    return FIRST_PICTURE
  }

  return 1
}

// Rounded up, or a missing part of a pixel would break the longest line in two.
function measurePanel(
  panel: ViewInstance | null,
  setSize: (size: PanelSize) => void,
) {
  const panelBox = panel?.getBoundingClientRect()

  if (panelBox == null) {
    return
  }

  setSize({
    width: Math.ceil(panelBox.width),
    height: Math.ceil(panelBox.height),
  })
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
    place: {
      position: 'absolute',
      zIndex: 1,
    },
    unmeasured: {
      opacity: 0,
    },
    cutting: {
      overflow: 'hidden',
    },
    carried: {
      position: 'absolute',
      margin: 0,
      borderColor: theme.transparent,
      backgroundColor: theme.transparent,
      boxShadow: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
