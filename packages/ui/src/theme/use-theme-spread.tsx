import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import {
  type GestureResponderEvent,
  I18nManager,
  Platform,
  type ViewInstance,
} from 'react-native'
import { useAppDesign } from '../design/design-provider'
import { useDirection } from '../design/direction'
import { readStatusBarHeight } from '../device/status-bar-height'
import { useReducedMotion, useTimeScale } from '../hooks/use-reduced-motion'
import type { SceneChoice, SceneControls, ThemeChange } from './scene-choice'
import { canSpreadOverPage, spreadOverPage } from './theme-page-spread'
import { ThemeSpreadLayer } from './theme-spread-layer'
import type { SpreadScreen, ThemeSpread } from './theme-spreads'

export type ThemeMode = 'light' | 'dark'

interface ThemeSpreadSettings {
  colorMode: ThemeMode
  onColorModeChange: (themeMode: ThemeMode, change?: ThemeChange) => void
  // The name of an effect, or a whole scene such as skeletonScene.
  spread?: ThemeSpread | SceneChoice | undefined
  duration?: number | undefined
}

interface ThemeSpreadParts {
  buttonRef: RefObject<ViewInstance | null>
  changeTheme: () => void
  layer: ReactNode
  // Only for a button that a scene draws itself, like the ThemeToggle.
  isButtonDrawnByScene: boolean
  pullHandlers: object
}

// One press that has not reached the screen yet.
interface ThemePress {
  newMode: ThemeMode
  tellApp: () => void
  onShown: () => void
}

interface CoveringPress {
  press: ThemePress
  start: Omit<SpreadScreen, 'width' | 'height'>
}

export function useThemeSpread({
  colorMode,
  onColorModeChange,
  spread: chosenSpread = 'none',
  duration,
}: ThemeSpreadSettings): ThemeSpreadParts {
  const appDesign = useAppDesign()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const spreadMilliseconds = (duration ?? USUAL_MILLISECONDS) * timeScale
  const isRightToLeft = useIsRightToLeft()
  const buttonRef = useRef<ViewInstance>(null)
  const { spread, scene } = splitChoice(chosenSpread)
  const sceneControls = useRef<SceneControls>(null)
  const [isButtonDrawnByScene, setIsButtonDrawnByScene] = useState(false)
  const waitingPress = useRef<ThemePress | null>(null)
  const latestOnColorModeChange = useRef(onColorModeChange)
  const [covering, setCovering] = useState<CoveringPress | null>(null)

  useLayoutEffect(function rememberOnColorModeChange() {
    latestOnColorModeChange.current = onColorModeChange
  })

  useLayoutEffect(
    function finishShownPress() {
      const press = waitingPress.current

      if (press?.newMode == colorMode) {
        waitingPress.current = null
        press.onShown()
      }
    },
    [colorMode],
  )

  // A button that leaves its screen takes the cover with it, so nothing else
  // would tell the app. A browser finishes the press without the button.
  useEffect(function finishPressOfLeavingButton() {
    return function tellAppBeforeLeaving() {
      if (canSpreadOverPage() == false) {
        waitingPress.current?.tellApp()
      }
    }
  }, [])

  function changeTheme() {
    if (sceneControls.current?.canPlay) {
      sceneControls.current.play()

      return
    }

    const button = buttonRef.current

    // Without the button there is no place to start from.
    if (spread == 'none' || isMotionReduced || button == null) {
      onColorModeChange(pickOtherMode(colorMode))

      return
    }

    const press = startPress()

    button.measureInWindow(function spreadFromButton(left, top, width, height) {
      if (waitingPress.current != press) {
        return
      }

      const start = {
        buttonX: left + width / 2,
        buttonY: top + readStatusBarHeight() + height / 2,
        isRightToLeft,
        isGettingDark: press.newMode == 'dark',
      }

      if (canSpreadOverPage()) {
        setCovering(null)
        spreadOverPage({
          milliseconds: spreadMilliseconds,
          spread,
          start,
          onEnd: forgetPress,
          showNewTheme,
        })

        return
      }

      setCovering({ press, start })
    })

    function showNewTheme() {
      return new Promise<void>(function waitForNewTheme(resolve) {
        press.onShown = resolve
        press.tellApp()
        setTimeout(resolve, LONGEST_WAIT_MILLISECONDS)
      })
    }

    function forgetPress() {
      if (waitingPress.current == press) {
        waitingPress.current = null
      }
    }
  }

  // A press while the last one still moves first ends that one, so every press
  // reaches the app, in order and once.
  function startPress(): ThemePress {
    const lastPress = waitingPress.current
    let newMode = pickOtherMode(colorMode)
    let isAppTold = false

    if (lastPress != null) {
      lastPress.tellApp()
      newMode = pickOtherMode(lastPress.newMode)
    }

    function tellApp() {
      if (isAppTold) {
        return
      }

      isAppTold = true
      latestOnColorModeChange.current(newMode)
    }

    const press = { newMode, tellApp, onShown: doNothing }

    waitingPress.current = press

    return press
  }

  function removeLayer() {
    waitingPress.current = null
    setCovering(null)
  }

  function startTouch(event: GestureResponderEvent) {
    sceneControls.current?.startTouch(event)
  }

  function moveTouch(event: GestureResponderEvent) {
    sceneControls.current?.moveTouch(event)
  }

  function endTouch() {
    sceneControls.current?.endTouch()
  }

  // The button itself answers every touch, so the pull reads the plain touches.
  let pullHandlers: object = {
    cancelable: false,
    onTouchStart: startTouch,
    onTouchMove: moveTouch,
    onTouchEnd: endTouch,
    onTouchCancel: endTouch,
  }

  // In a browser the scene listens to the button by itself.
  if (Platform.OS == 'web') {
    pullHandlers = {}
  }

  let scenePlayer: ReactNode = null

  if (scene != null && isMotionReduced == false) {
    // eslint-disable-next-line react-hooks/refs -- only read while a scene plays
    scenePlayer = scene.showPlayer({
      buttonRef,
      colorMode,
      controlsRef: sceneControls,
      duration,
      isOnStage: isButtonDrawnByScene,
      onColorModeChange,
      onStageChange: setIsButtonDrawnByScene,
    })
  }

  const layer = (
    <>
      {scenePlayer}

      {covering != null && spread != 'none' && (
        <ThemeSpreadLayer
          key={covering.press.newMode}
          color={appDesign[covering.press.newMode].background}
          milliseconds={spreadMilliseconds}
          spread={spread}
          start={covering.start}
          onCovered={covering.press.tellApp}
          onGone={removeLayer}
        />
      )}
    </>
  )

  return { buttonRef, changeTheme, isButtonDrawnByScene, layer, pullHandlers }
}

// Where a scene can't play, for example without ThemeScenePages on a phone, the
// new theme fades in.
function splitChoice(spread: ThemeSpread | SceneChoice): {
  spread: ThemeSpread
  scene: SceneChoice | null
} {
  if (typeof spread == 'string') {
    return { spread, scene: null }
  }

  return { spread: 'fade', scene: spread }
}

// A phone follows its own language, the web follows the DirectionProvider.
function useIsRightToLeft(): boolean {
  const direction = useDirection()

  if (Platform.OS == 'web') {
    return direction == 'rtl'
  }

  return I18nManager.getConstants().isRTL
}

function pickOtherMode(themeMode: ThemeMode): ThemeMode {
  if (themeMode == 'light') {
    return 'dark'
  }

  return 'light'
}

function doNothing() {}

const USUAL_MILLISECONDS = 800

// Some apps save the choice first, or refuse it. The page never waits longer.
const LONGEST_WAIT_MILLISECONDS = 300
