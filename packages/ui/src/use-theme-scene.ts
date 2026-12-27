import {
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  Platform,
  type ViewInstance,
} from 'react-native'
import type { ThemeScene } from './theme-scene'
import { createScenePlayer, type ScenePlayer } from './theme-scene-player'
import { useSceneTheatre } from './theme-scene-stage'
import type { ThemeMode } from './use-theme-spread'

interface ThemeSceneSettings {
  // Null while the button uses a plain effect, or shows no movement.
  scene: ThemeScene | null
  buttonRef: RefObject<ViewInstance | null>
  colorMode: ThemeMode
  onColorModeChange: (themeMode: ThemeMode) => void
  // In milliseconds. Without it every scene takes its own time.
  duration: number | undefined
  timeScale: number
}

interface ThemeSceneParts {
  // False on a phone without ThemeScenePages.
  canPlay: boolean
  play: () => void
  // While the scene draws the button, the button itself stays empty.
  isButtonDrawnByScene: boolean
  pullHandlers: object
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
  timeScale,
}: ThemeSceneSettings): ThemeSceneParts {
  const [isOnStage, setIsOnStage] = useState(false)
  const playerRef = useRef<ScenePlayer | null>(null)
  const wakeUpRef = useRef(doNothing)
  const pullStartY = useRef(0)
  const isPulling = useRef(false)
  const hasRope = scene?.rope != null
  const waitingForTheme = useRef<WaitingForTheme | null>(null)
  const latest = useRef({ colorMode, onColorModeChange, duration, timeScale })

  const theatre = useSceneTheatre({
    buttonRef,

    readAppTheme() {
      return latest.current.colorMode
    },

    changeAppTheme(theme) {
      return new Promise(function waitForTheme(resolve) {
        waitingForTheme.current = { theme, tellShown: resolve }
        latest.current.onColorModeChange(theme)
        setTimeout(resolve, LONGEST_WAIT_MILLISECONDS)
      })
    },
  })

  useLayoutEffect(function rememberSettings() {
    latest.current = { colorMode, onColorModeChange, duration, timeScale }

    if (waitingForTheme.current?.theme == colorMode) {
      waitingForTheme.current.tellShown()
      waitingForTheme.current = null
    }
  })

  useEffect(
    function preparePlayer() {
      if (scene == null || theatre == null) {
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
        const lastTheme = player.readLastTheme()

        if (nextPicture != null) {
          cancelAnimationFrame(nextPicture)
        }

        playerRef.current = null
        wakeUpRef.current = doNothing
        disconnect()
        theatre.close()

        if (lastTheme != latest.current.colorMode) {
          latest.current.onColorModeChange(lastTheme)
        }
      }

      function wakeUp() {
        if (nextPicture != null) {
          return
        }

        lastPictureAt = null
        setIsOnStage(true)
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
          setIsOnStage(false)
        }
      }
    },
    [scene, theatre],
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

  // The button itself answers every touch, so the pull reads the plain touches.
  const touchHandlers = {
    cancelable: false,

    onTouchStart({ nativeEvent }: GestureResponderEvent) {
      pullStartY.current = nativeEvent.pageY
      isPulling.current = false
      playerRef.current?.pointAt(true)
      wakeUpRef.current()
    },

    onTouchMove({ nativeEvent }: GestureResponderEvent) {
      const pulled = nativeEvent.pageY - pullStartY.current

      if (hasRope && pulled > SHORTEST_PULL) {
        isPulling.current = true
      }

      if (isPulling.current) {
        playerRef.current?.pull({ x: nativeEvent.pageX, y: nativeEvent.pageY })
        wakeUpRef.current()
      }
    },

    onTouchEnd: endTouch,
    onTouchCancel: endTouch,
  }

  const parts = {
    canPlay: scene != null && theatre != null,
    play,
    isButtonDrawnByScene: isOnStage || theatre?.isSecondPage == true,
  }

  // In a browser the stage listens to the button by itself.
  if (Platform.OS == 'web') {
    return { ...parts, pullHandlers: {} }
  }

  return { ...parts, pullHandlers: touchHandlers }
}

function doNothing() {}

const SHORTEST_PULL = 8

// After a pause the scene goes on from where it was, instead of jumping ahead.
const LONGEST_STEP = 0.05

// Some apps save the choice first, or refuse it. The page never waits longer.
const LONGEST_WAIT_MILLISECONDS = 300
