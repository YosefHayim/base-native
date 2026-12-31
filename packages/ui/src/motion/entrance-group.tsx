import { Children, type ReactNode, useEffect, useRef, useState } from 'react'
import {
  Animated,
  type StyleProp,
  View,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'

import { useDesign } from '../design/design-provider'
import { canUseNativeDriver } from '../device/native-driver'
import { useAnimatedValue } from '../hooks/use-animated-value'
import { usePlaceOnPage } from '../hooks/use-place-on-page'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import { useRightToLeft } from '../hooks/use-right-to-left'
import { useScreenReaderOnPhone } from '../hooks/use-screen-reader-on-phone'
import {
  describeMoment,
  type EntrancePreset,
  pickMovement,
} from './entrance/entrance'
import {
  LONGEST_TURN_MILLISECONDS,
  readTurnStep,
  type TurnQueue,
  takeTurn,
} from './entrance/turns'

interface EntranceGroupProps {
  children: ReactNode
  preset?: EntrancePreset | undefined
  style?: StyleProp<ViewStyle>
}

// Its children appear one after another, each when it comes into view.
export function EntranceGroup({ children, preset, style }: EntranceGroupProps) {
  const [queue] = useState<TurnQueue>(function startQueue() {
    return { nextStart: 0 }
  })
  const step = readTurnStep(Children.count(children))

  return (
    <View style={style}>
      {Children.map(children, function giveTurn(part) {
        return (
          <EntranceTurn preset={preset} queue={queue} step={step}>
            {part}
          </EntranceTurn>
        )
      })}
    </View>
  )
}

interface EntranceTurnProps {
  children: ReactNode
  preset: EntrancePreset | undefined
  queue: TurnQueue
  step: number
}

function EntranceTurn({ children, preset, queue, step }: EntranceTurnProps) {
  const [hasLanded, setHasLanded] = useState(false)
  const { motion } = useDesign()
  const isMotionReduced = useReducedMotion()
  const isScreenReaderOn = useScreenReaderOnPhone()
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const area = useRef<ViewInstance>(null)
  const progress = useAnimatedValue(0)

  const shownPreset = preset ?? motion.entrance ?? 'rise'
  const isThereAtOnce =
    isMotionReduced || isScreenReaderOn || shownPreset == 'none'
  const isStillToLand = isThereAtOnce == false && hasLanded == false
  const { place, look } = usePlaceOnPage(area, isStillToLand)
  // What was scrolled past is simply there.
  const isWaiting = isStillToLand && place != 'passed'
  const movement = pickMovement(shownPreset, isMotionReduced)
  const milliseconds = Math.min(
    movement.milliseconds * timeScale,
    LONGEST_TURN_MILLISECONDS,
  )

  useEffect(
    function playTurn() {
      if (isWaiting == false || place == 'ahead') {
        return
      }

      const entering = Animated.timing(progress, {
        toValue: 1,
        delay: takeTurn({ queue, now: Date.now(), step }),
        duration: milliseconds,
        easing: movement.easing,
        useNativeDriver: canUseNativeDriver(),
      })

      entering.start(function rememberLanding({ finished }) {
        if (finished) {
          setHasLanded(true)
        }
      })

      return function stopTurn() {
        entering.stop()
      }
    },
    [isWaiting, place, milliseconds, movement, progress, queue, step],
  )

  // Nothing takes a press before it can be seen.
  let pointerEvents: 'none' | undefined

  if (isWaiting && place == 'ahead') {
    pointerEvents = 'none'
  }

  // It takes its room from the start, so nothing moves when it appears.
  return (
    <Animated.View
      ref={area}
      collapsable={false}
      onLayout={look}
      pointerEvents={pointerEvents}
      style={isWaiting && describeMoment({ movement, progress, isRightToLeft })}
    >
      {children}
    </Animated.View>
  )
}
