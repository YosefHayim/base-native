import {
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { I18nManager, Platform, type ViewInstance } from 'react-native'
import { useAppDesign } from './design-provider'
import { useDirection } from './direction'
import { readStatusBarHeight } from './status-bar-height'
import { canSpreadOverPage, spreadOverPage } from './theme-page-spread'
import type { ThemeScene } from './theme-scene'
import { ThemeSpreadLayer } from './theme-spread-layer'
import type { SpreadScreen, ThemeSpread } from './theme-spreads'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { useThemeScene } from './use-theme-scene'

export type ThemeMode = 'light' | 'dark'

interface ThemeSpreadSettings {
  colorMode: ThemeMode
  onColorModeChange: (themeMode: ThemeMode) => void
  // The name of an effect, or a whole scene such as skeletonScene.
  spread?: ThemeSpread | ThemeScene | undefined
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
  let playedScene = scene

  if (isMotionReduced) {
    playedScene = null
  }

  const themeScene = useThemeScene({
    scene: playedScene,
    buttonRef,
    colorMode,
    onColorModeChange,
    duration,
    timeScale,
  })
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
    if (themeScene.canPlay) {
      themeScene.play()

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

  const { isButtonDrawnByScene, pullHandlers } = themeScene
  const parts = { buttonRef, changeTheme, isButtonDrawnByScene, pullHandlers }

  if (covering == null || spread == 'none') {
    return { ...parts, layer: null }
  }

  const { press, start } = covering
  const coveringDesign = appDesign[press.newMode]

  const layer = (
    <ThemeSpreadLayer
      key={press.newMode}
      color={coveringDesign.background}
      milliseconds={spreadMilliseconds}
      spread={spread}
      start={start}
      onCovered={press.tellApp}
      onGone={removeLayer}
    />
  )

  return { ...parts, layer }
}

// Where a scene can't play, for example without ThemeScenePages on a phone, the
// new theme fades in.
function splitChoice(spread: ThemeSpread | ThemeScene): {
  spread: ThemeSpread
  scene: ThemeScene | null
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
