import { useEffect, useLayoutEffect, useRef } from 'react'
import type { GestureResponderEvent } from 'react-native'
import { useTimeScale } from '../hooks/use-reduced-motion'
import type { SceneControls, ScenePlayerProps } from './scene-choice'
import { createScenePlayer, type ScenePlayer } from './theme-scene/player'
import { useSceneTheatre } from './theme-scene/stage'
import type { ThemeScene } from './theme-scene/theme-scene'
import type { ThemeMode } from './use-theme-spread'

interface ThemeSceneSettings extends Omit<ScenePlayerProps, 'controlsRef'> {
  scene: ThemeScene
}

interface WaitingForTheme {
  theme: ThemeMode
  tellShown: () => void
}

export function useThemeScene({
  scene,
  buttonRef,
  colorMode,
  onColorModeChange,
  duration,
  isOnStage,
  onStageChange,
}: ThemeSceneSettings): SceneControls {
  const timeScale = useTimeScale()
  const playerRef = useRef<ScenePlayer | null>(null)
  const wakeUpRef = useRef(doNothing)
  const pullStartY = useRef(0)
  const isPulling = useRef(false)
  const waitingForTheme = useRef<WaitingForTheme | null>(null)
  const latest = useRef({ colorMode, onColorModeChange, duration, timeScale })

  const theatre = useSceneTheatre({
    buttonRef,

    // The app was asked for a theme before it shows it.
    readAppTheme() {
      return waitingForTheme.current?.theme ?? latest.current.colorMode
    },

    changeAppTheme(theme, isOnlyShown) {
      return new Promise(function waitForTheme(resolve) {
        const waiting = { theme, tellShown: resolve }

        // The app shows it already, and only learns that it can save it.
        if (theme != latest.current.colorMode) {
          waitingForTheme.current = waiting
        }

        tellApp(theme, isOnlyShown)

        if (waitingForTheme.current != waiting) {
          resolve()

          return
        }

        setTimeout(function stopWaiting() {
          if (waitingForTheme.current == waiting) {
            waitingForTheme.current = null
          }

          resolve()
        }, LONGEST_WAIT_MILLISECONDS)
      })
    },
  })

  function tellApp(theme: ThemeMode, isOnlyShown: boolean) {
    if (isOnlyShown) {
      latest.current.onColorModeChange(theme, { isOnlyShown })
    } else {
      latest.current.onColorModeChange(theme)
    }
  }

  useLayoutEffect(function rememberSettings() {
    latest.current = { colorMode, onColorModeChange, duration, timeScale }

    if (waitingForTheme.current?.theme == colorMode) {
      waitingForTheme.current.tellShown()
      waitingForTheme.current = null
    }
  })

  useEffect(
    function preparePlayer() {
      if (theatre == null) {
        return
      }

      let nextPicture: number | null = null
      let lastPictureAt: number | null = null

      const player = createScenePlayer({
        scene,
        stage: theatre,
        readTimeScale(sceneSeconds) {
          const settings = latest.current

          if (settings.duration == null) {
            return settings.timeScale
          }

          const wantedSeconds = settings.duration / 1000

          return (wantedSeconds / sceneSeconds) * settings.timeScale
        },
      })

      const disconnect = theatre.connect(player, wakeUp)

      playerRef.current = player
      wakeUpRef.current = wakeUp

      return function leaveStage() {
        if (nextPicture != null) {
          cancelAnimationFrame(nextPicture)
        }

        playerRef.current = null
        wakeUpRef.current = doNothing
        player.endAtOnce()
        player.leave()
        disconnect()
        theatre.close()
        onStageChange(false)
      }

      function wakeUp() {
        if (nextPicture != null) {
          return
        }

        lastPictureAt = null
        onStageChange(true)
        player.moveForward(0)
        nextPicture = requestAnimationFrame(showNextPicture)
      }

      function showNextPicture(now: number) {
        const passed = (now - (lastPictureAt ?? now)) / 1000
        const isMoving = player.moveForward(Math.min(passed, LONGEST_STEP))

        lastPictureAt = now
        nextPicture = null

        if (isMoving) {
          nextPicture = requestAnimationFrame(showNextPicture)
        } else {
          onStageChange(false)
        }
      }
    },
    [scene, theatre, onStageChange],
  )

  // The scene draws the button of the first page over both, so the second page
  // of a phone never shows its own.
  useLayoutEffect(
    function hideButtonOfSecondPage() {
      if (theatre?.isSecondPage) {
        onStageChange(true)
      }
    },
    [theatre, onStageChange],
  )

  // The button draws itself again first, so it never disappears between the two.
  useLayoutEffect(
    function clearStage() {
      if (isOnStage == false) {
        theatre?.close()
      }
    },
    [isOnStage, theatre],
  )

  function play() {
    // The finger that just let go of the rope doesn't press the button too.
    if (isPulling.current) {
      return
    }

    playerRef.current?.press()
    wakeUpRef.current()
  }

  function endTouch() {
    playerRef.current?.pointAt(false)

    if (isPulling.current) {
      playerRef.current?.letGo()

      requestAnimationFrame(function forgetPull() {
        isPulling.current = false
      })
    }
  }

  function startTouch({ nativeEvent }: GestureResponderEvent) {
    pullStartY.current = nativeEvent.pageY
    isPulling.current = false
    playerRef.current?.pointAt(true)
    wakeUpRef.current()
  }

  function moveTouch({ nativeEvent }: GestureResponderEvent) {
    const pulled = nativeEvent.pageY - pullStartY.current

    if (scene.rope != null && pulled > SHORTEST_PULL) {
      isPulling.current = true
    }

    if (isPulling.current) {
      playerRef.current?.pull({ x: nativeEvent.pageX, y: nativeEvent.pageY })
      wakeUpRef.current()
    }
  }

  return { canPlay: theatre != null, play, startTouch, moveTouch, endTouch }
}

function doNothing() {}

const SHORTEST_PULL = 8

// After a pause the scene goes on from where it was, instead of jumping ahead.
const LONGEST_STEP = 0.05

// Some apps save the choice first, or refuse it. The page never waits longer.
const LONGEST_WAIT_MILLISECONDS = 300
