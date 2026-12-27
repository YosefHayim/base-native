import { useIsOnScreen } from 'base-native/illustration-on-screen'
import { canUseNativeDriver } from 'base-native/native-driver'
import { useReducedMotion } from 'base-native/use-reduced-motion'
import { useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  View,
  type ViewInstance,
} from 'react-native'
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg'

import { docsColors, readDeviceColor } from '@/docs/docs-colors'
import { WindowBox } from '@/docs/window-box'
import type { WindowLook } from '@/docs/window-look'
import type { DesignChoices } from './design-bar'
import type { FactEvent } from './fact-line'
import type { FactScene } from './fact-story'
import { narrowWindow } from './window-widths'

interface FactFrameProps {
  position: number
  scene: FactScene
  choices: DesignChoices
  isPlaying: boolean
  onEvent: (event: FactEvent) => void
}

// Every scene is drawn on a sheet of this size, in the middle of its frame.
export const SHEET_WIDTH = 336
export const SHEET_HEIGHT = 232

const LEAVE_MILLISECONDS = 140
const RETURN_MILLISECONDS = 260

// Says nothing to a screen reader: the words under it already do.
export function FactFrame({
  position,
  scene,
  choices,
  isPlaying,
  onEvent,
}: FactFrameProps) {
  const { seconds, Picture } = scene
  const middle = useRef<ViewInstance>(null)
  const isHalfInView = useIsOnScreen(middle)
  const isMotionReduced = useReducedMotion()
  const canPlay = isHalfInView && isMotionReduced == false
  const [clock] = useState(createClock)
  const [presence] = useState(createPresence)

  const story = useMemo(
    function describeStory() {
      return { clock, seconds }
    },
    [clock, seconds],
  )

  useEffect(
    function takeTurns() {
      if (canPlay == false) {
        return
      }

      onEvent({ what: 'comes-into-view', scene: position })

      return function makeRoom() {
        onEvent({ what: 'leaves-view', scene: position })
      }
    },
    [canPlay, onEvent, position],
  )

  useEffect(
    function tellStory() {
      if (isPlaying == false) {
        return
      }

      let isOver = false

      clock.setValue(0)
      presence.setValue(1)

      const telling = Animated.timing(clock, {
        toValue: 1,
        duration: seconds * 1000,
        easing: Easing.linear,
        isInteraction: false,
        useNativeDriver: canUseNativeDriver(),
      })

      telling.start(function rest({ finished }) {
        if (finished) {
          isOver = true
          clock.setValue(0)
          onEvent({ what: 'ends', scene: position })
        }
      })

      // Stopped halfway, the finished picture fades in over the last moment.
      return function restEarly() {
        if (isOver) {
          return
        }

        telling.stop()

        fade(presence, 0, LEAVE_MILLISECONDS).start(function showRest({
          finished,
        }) {
          if (finished) {
            clock.setValue(0)
            fade(presence, 1, RETURN_MILLISECONDS).start()
          }
        })
      }
    },
    [clock, isPlaying, onEvent, position, presence, seconds],
  )

  function playAgain() {
    if (isMotionReduced == false) {
      onEvent({ what: 'is-touched', scene: position })
    }
  }

  return (
    <WindowBox
      aria-hidden
      id={`front-fact-frame-${position}`}
      style={looks.frame}
      windowLooks={frameLooks}
    >
      <Pressable
        accessible={false}
        tabIndex={-1}
        style={looks.touchArea}
        onHoverIn={playAgain}
        onPress={playAgain}
      >
        <SceneLight />
        <View ref={middle} style={looks.middle} />

        <Animated.View
          inert
          pointerEvents="none"
          style={[looks.fill, { opacity: presence }]}
        >
          <WindowBox
            id={`front-fact-sheet-${position}`}
            style={looks.sheet}
            windowLooks={sheetLooks}
          >
            <Picture choices={choices} story={story} />
          </WindowBox>
        </Animated.View>
      </Pressable>
    </WindowBox>
  )
}

function createClock() {
  return new Animated.Value(0)
}

function createPresence() {
  return new Animated.Value(1)
}

function fade(presence: Animated.Value, toValue: number, duration: number) {
  return Animated.timing(presence, {
    toValue,
    duration,
    isInteraction: false,
    useNativeDriver: canUseNativeDriver(),
  })
}

// All six scenes stand in the same light, from above on the left.
function SceneLight() {
  const paintId = useId()
  const light = readDeviceColor('sceneLight')

  return (
    <Svg height="100%" style={looks.fill} width="100%">
      <Defs>
        <RadialGradient cx="0.24" cy="0" id={paintId} r="0.95">
          <Stop offset="0" stopColor={light} />
          <Stop offset="1" stopColor={light} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect fill={`url(#${paintId})`} height="100%" width="100%" />
    </Svg>
  )
}

const looks = StyleSheet.create({
  frame: {
    height: SHEET_HEIGHT,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: docsColors.hairline,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: docsColors.stage,
  },
  touchArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  middle: {
    position: 'absolute',
    top: '50%',
    left: 0,
    right: 0,
    height: 1,
  },
  fill: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    width: SHEET_WIDTH,
    height: SHEET_HEIGHT,
  },
})

const frameLooks: WindowLook[] = [
  { below: narrowWindow, look: { height: 200 } },
  { below: 360, look: { height: 190 } },
]

const sheetLooks: WindowLook[] = [
  { below: narrowWindow, look: { transform: 'scale(0.862)' } },
  { below: 360, look: { transform: 'scale(0.82)' } },
]
