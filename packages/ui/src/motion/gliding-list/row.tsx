import {
  type ComponentRef,
  type ReactNode,
  useEffectEvent,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { Animated, Easing, type View } from 'react-native'

import { canUseNativeDriver } from '../../device/native-driver'
import { pickImportance } from '../../device/screen-reader-reach'
import { useAnimatedValue } from '../../hooks/use-animated-value'
import { useFadeScale, useTimeScale } from '../../hooks/use-reduced-motion'
import { useRightToLeft } from '../../hooks/use-right-to-left'
import {
  type Glide,
  isSamePlace,
  type RowPlace,
  readStartingShift,
} from './places'

interface GlidingListRowProps {
  rowKey: string
  children: ReactNode
  isLeaving: boolean
  // A row that was not there when the list first showed fades in.
  isNew: boolean
  glideMilliseconds: number
  fadeMilliseconds: number
  onGone: (rowKey: string) => void
}

// What a phone and a browser both tell about a drawn view. Neither counts the
// movement on it.
interface LaidOutNode {
  offsetLeft: number
  offsetTop: number
  offsetWidth: number
  offsetHeight: number
  offsetParent: { offsetWidth: number } | null
}

export function GlidingListRow({
  rowKey,
  children,
  isLeaving,
  isNew,
  glideMilliseconds,
  fadeMilliseconds,
  onGone,
}: GlidingListRowProps) {
  const [place, setPlace] = useState<RowPlace | null>(null)
  const [isFadingIn] = useState(isNew)
  const timeScale = useTimeScale()
  const fadeScale = useFadeScale()
  const isRightToLeft = useRightToLeft()
  const hasStartedLeavingRef = useRef(false)
  const rowRef = useRef<ComponentRef<typeof View>>(null)
  const placeRef = useRef<RowPlace | null>(null)
  const glideRef = useRef<Glide | null>(null)
  const across = useAnimatedValue(0)
  const down = useAnimatedValue(0)
  let firstOpacity = 1

  if (isFadingIn) {
    firstOpacity = 0
  }

  const opacity = useAnimatedValue(firstOpacity)

  function followPlace() {
    if (isLeaving) {
      return
    }

    const newPlace = readPlace(rowRef.current, isRightToLeft)

    if (newPlace == null) {
      return
    }

    const oldPlace = placeRef.current

    if (oldPlace != null && isSamePlace(oldPlace, newPlace)) {
      return
    }

    placeRef.current = newPlace
    setPlace(newPlace)

    if (oldPlace != null) {
      glideFrom(oldPlace, newPlace)
    }
  }

  function glideFrom(oldPlace: RowPlace, newPlace: RowPlace) {
    const duration = glideMilliseconds * timeScale

    if (duration == 0) {
      return
    }

    const now = Date.now()
    const shift = readStartingShift({
      oldPlace,
      newPlace,
      runningGlide: glideRef.current,
      now,
    })

    glideRef.current = {
      fromAcross: shift.across,
      fromDown: shift.down,
      startedAt: now,
      duration,
    }
    across.setValue(shift.across)
    down.setValue(shift.down)

    const settings = {
      toValue: 0,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: canUseNativeDriver(),
    }
    const movement = Animated.parallel([
      Animated.timing(across, settings),
      Animated.timing(down, settings),
    ])

    movement.start()
  }

  // Runs after every drawing of the list, before anyone sees it.
  useLayoutEffect(followPlace)

  const startFade = useEffectEvent(function fadeInOrOut(leaves: boolean) {
    let toValue = 1
    let delay = 0

    if (leaves) {
      toValue = 0
      hasStartedLeavingRef.current = true
    }

    // The other rows move apart first.
    // A row that was leaving comes back at once.
    if (isFadingIn && hasStartedLeavingRef.current == false) {
      delay = glideMilliseconds * timeScale
    }

    const fade = Animated.timing(opacity, {
      toValue,
      delay,
      duration: fadeMilliseconds * fadeScale,
      useNativeDriver: canUseNativeDriver(),
    })

    fade.start(function forgetGoneRow({ finished }) {
      if (finished && leaves) {
        onGone(rowKey)
      }
    })

    return fade
  })

  useLayoutEffect(
    function followLeaving() {
      const fade = startFade(isLeaving)

      return function stopFading() {
        fade.stop()
      }
    },
    [isLeaving],
  )

  let leavingStyle = null

  // Out of the flow, so the other rows can close the gap at once.
  if (isLeaving && place != null) {
    leavingStyle = {
      position: 'absolute' as const,
      top: place.top,
      start: place.start,
      // The measure is rounded down, and words would wrap without this point.
      width: place.width + 1,
      height: place.height,
    }
  }

  let pointerEvents: 'auto' | 'none' = 'auto'

  if (isLeaving) {
    pointerEvents = 'none'
  }

  return (
    <Animated.View
      aria-hidden={isLeaving}
      accessibilityElementsHidden={isLeaving}
      importantForAccessibility={pickImportance(isLeaving)}
      ref={rowRef}
      style={[
        leavingStyle,
        {
          pointerEvents,
          opacity,
          transform: [{ translateX: across }, { translateY: down }],
        },
      ]}
      onLayout={followPlace}
    >
      {children}
    </Animated.View>
  )
}

function readPlace(node: unknown, isRightToLeft: boolean): RowPlace | null {
  if (isLaidOut(node) == false || node.offsetParent == null) {
    return null
  }

  const left = node.offsetLeft
  const width = node.offsetWidth
  let start = left

  if (isRightToLeft) {
    start = node.offsetParent.offsetWidth - left - width
  }

  return {
    left,
    start,
    width,
    top: node.offsetTop,
    height: node.offsetHeight,
  }
}

function isLaidOut(node: unknown): node is LaidOutNode {
  return typeof node == 'object' && node != null && 'offsetParent' in node
}
