import { type ReactNode, useEffect, useEffectEvent, useRef } from 'react'
import {
  Animated,
  Easing,
  StyleSheet,
  type ViewInstance,
  type ViewStyle,
} from 'react-native'
import { useDesign } from 'touchmade/design-provider'
import { canUseNativeDriver } from 'touchmade/parts/native-driver'
import { useRightToLeft } from 'touchmade/parts/use-right-to-left'
import { useTimeScale } from 'touchmade/use-reduced-motion'

import { focusScreen } from './screen-focus'
import {
  type CoveringScreen,
  listWayAside,
  listWayIn,
  type MovesLike,
  pickPace,
  pickShade,
  type ScreenMotion,
  type ScreenMovement,
  type ScreenRoom,
} from './screen-movements'
import { InFrontContext } from './use-is-away'
import { useSwipeBack } from './use-swipe-back'

interface MovingScreenProps {
  movement: ScreenMovement
  movesLike: MovesLike
  motion: ScreenMotion
  // The screen right over this one.
  covering?: CoveringScreen | undefined
  room?: ScreenRoom
  // Where a sheet stands. Other screens fill the room.
  box?: ViewStyle | undefined
  isLeaving: boolean
  // Another screen is in front, so nothing here can be pressed or heard.
  isBehind: boolean
  // Lets the app behind shine through and be used, as a small call does.
  isSeeThrough?: boolean
  // What a screen reader calls it.
  name: string
  // False when the app has just started, so the page around it keeps the focus.
  takesFocus: boolean
  onArrived?: (() => void) | undefined
  onLeaving: () => void
  onGone: () => void
  // Says whether the screen left. One that stays comes back to its place.
  onSwipeBack?: (() => boolean) | undefined
  children: ReactNode
}

const UNKNOWN_ROOM: ScreenRoom = { width: 0, height: 0 }

// One screen that comes in and goes out the way its device does it.
export function MovingScreen({
  movement,
  movesLike,
  motion,
  covering,
  room = UNKNOWN_ROOM,
  box,
  isLeaving,
  isBehind,
  isSeeThrough = false,
  name,
  takesFocus,
  onArrived,
  onLeaving,
  onGone,
  onSwipeBack,
  children,
}: MovingScreenProps) {
  const design = useDesign()
  const timeScale = useTimeScale()
  const isRightToLeft = useRightToLeft()
  const screen = useRef<ViewInstance>(null)
  const swipe = useSwipeBack({
    screen,
    motion,
    movesLike,
    isRightToLeft,
    onSwipeBack,
  })

  const startLeaving = useEffectEvent(onLeaving)
  const finishMoving = useEffectEvent(function finishMoving() {
    if (isLeaving) {
      onGone()
      return
    }

    onArrived?.()
  })

  useEffect(
    function moveInOrOut() {
      const pace = pickPace(movesLike, movement, isLeaving)
      const place = Number(isLeaving == false)

      const moving = Animated.timing(motion.presence, {
        toValue: place,
        duration: pace.milliseconds * timeScale,
        easing: pace.easing,
        useNativeDriver: canUseNativeDriver(),
      })
      const fading = Animated.timing(motion.visibility, {
        toValue: place,
        delay: pace.fade.delay * timeScale,
        duration: pace.fade.milliseconds * timeScale,
        easing: Easing.linear,
        useNativeDriver: canUseNativeDriver(),
      })

      function start() {
        // A screen that only slides is visible all the way.
        if (pace.fade.milliseconds == 0) {
          motion.visibility.setValue(1)
        } else {
          fading.start()
        }

        moving.start(function finish({ finished }) {
          if (finished == false) {
            return
          }

          // Without motion the screen is drawn a moment after it has arrived.
          // What it replaces stays until then, or a lock would show the app.
          if (timeScale == 0) {
            requestAnimationFrame(function waitUntilDrawn() {
              requestAnimationFrame(finishMoving)
            })
            return
          }

          finishMoving()
        })
      }

      if (isLeaving) {
        startLeaving()
        start()
        return
      }

      // The screen is drawn completely before it moves, so nobody sees it empty.
      let nextFrame = requestAnimationFrame(function waitUntilDrawn() {
        nextFrame = requestAnimationFrame(start)
      })

      return function stopWaiting() {
        cancelAnimationFrame(nextFrame)
      }
    },
    [isLeaving, motion, movement, movesLike, timeScale],
  )

  useEffect(
    function sayName() {
      if (name != '' && takesFocus && isBehind == false) {
        focusScreen(screen.current)
      }
    },
    [name, takesFocus, isBehind],
  )

  let towardsEnd: 1 | -1 = 1

  if (isRightToLeft) {
    towardsEnd = -1
  }

  const wayIn = listWayIn({ motion, movement, movesLike, room, towardsEnd })
  let movingCover = covering

  // With less motion this screen stands still under a push. A sheet leaves it in
  // sight, so its shade stays.
  if (timeScale == 0 && covering?.movement == 'push') {
    movingCover = undefined
  }

  const wayAside = listWayAside(movingCover, movesLike, towardsEnd)
  const shade = pickShade(movingCover, movesLike)
  const isPulledSmaller = movesLike == 'android' && movement == 'push'
  const isFullyCovered = isBehind && covering?.movement == 'push'
  const isRoomKnown = room.width > 0

  return (
    <Animated.View
      aria-hidden={isBehind}
      aria-label={name}
      inert={isBehind}
      ref={screen}
      role="group"
      style={[
        styles.screen,
        box,
        isSeeThrough == false && [
          styles.solid,
          { backgroundColor: design.background },
        ],
        isSeeThrough && styles.seeThrough,
        isPulledSmaller && {
          borderRadius: motion.pulled.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 28],
          }),
        },
        {
          opacity: motion.visibility,
          transform: [...wayIn, ...wayAside],
        },
      ]}
      {...swipe}
      {...(isFullyCovered &&
        isRoomKnown == false && { testID: 'covered-screen' })}
    >
      <InFrontContext value={isBehind == false}>{children}</InFrontContext>

      {shade != null && (
        <Animated.View
          style={[
            styles.shade,
            { backgroundColor: design.scrim, opacity: shade },
          ]}
        />
      )}
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    overflow: 'hidden',
  },
  solid: {
    boxShadow: '0px 0px 28px rgba(0, 0, 0, 0.14)',
  },
  seeThrough: {
    pointerEvents: 'box-none',
  },
  shade: {
    ...StyleSheet.absoluteFill,
    pointerEvents: 'none',
  },
})
