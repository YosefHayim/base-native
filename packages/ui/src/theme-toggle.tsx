import { useEffect, useId, useRef, useState } from 'react'
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import Svg, { Path } from 'react-native-svg'
import type { Design } from './design'
import {
  prepareLooks,
  useDesign,
  useLooks,
  useVibration,
} from './design-provider'
import { drawSunAndMoon } from './sun-and-moon'
import { Text } from './text'
import { drawScene, RESTING_PROMISE, type ThemeScene } from './theme-scene'
import { SceneButton } from './theme-scene-art'
import { pickSceneColors } from './theme-scene-looks'
import type { ThemeSpread } from './theme-spreads'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { type ThemeMode, useThemeSpread } from './use-theme-spread'
import { useWords } from './use-words'

// The app's list of words knows the words of the controls it uses, and no others.
declare module './language' {
  interface WordsOfControls {
    themeToggle: ThemeToggleWords
  }
}

interface ThemeToggleWords {
  lightThemeIsOn: string
  darkThemeIsOn: string
}

const englishWords = {
  // Only heard, with a screen reader.
  lightThemeIsOn: 'Light theme is on',
  darkThemeIsOn: 'Dark theme is on',
}

export { THEME_SPREADS, type ThemeSpread } from './theme-spreads'
export type { ThemeMode } from './use-theme-spread'

interface ThemeToggleProps {
  label: string
  colorMode: ThemeMode
  onColorModeChange: (themeMode: ThemeMode) => void
  // The name of an effect, or a whole scene such as skeletonScene.
  spread?: ThemeSpread | ThemeScene
  duration?: number
  lightLabel?: string
  darkLabel?: string
  style?: StyleProp<ViewStyle>
}

interface SunAndMoonProps {
  colorMode: ThemeMode
}

interface RestingSceneButtonProps extends SunAndMoonProps {
  scene: ThemeScene
}

export function ThemeToggle({
  label,
  colorMode,
  onColorModeChange,
  spread,
  duration,
  lightLabel,
  darkLabel,
  style,
}: ThemeToggleProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const stateLabelId = useId()
  const words = useWords('themeToggle', englishWords, {
    lightThemeIsOn: lightLabel,
    darkThemeIsOn: darkLabel,
  })
  const stateLabels = {
    light: words.lightThemeIsOn,
    dark: words.darkThemeIsOn,
  }

  const { isButtonDrawnByScene, ...themeSpread } = useThemeSpread({
    colorMode,
    onColorModeChange,
    spread,
    duration,
  })
  const { buttonRef, changeTheme, layer, pullHandlers } = themeSpread
  const scene = pickScene(spread)

  function handlePress() {
    vibrate('tick')
    changeTheme()
  }

  return (
    <>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        aria-describedby={stateLabelId}
        onPress={handlePress}
        ref={buttonRef}
        style={[looks.hit, scene != null && looks.sceneHit, style]}
        {...describeStateOnPhone(stateLabels[colorMode])}
        {...pullHandlers}
      >
        {scene == null && <SunAndMoon colorMode={colorMode} />}
        {scene != null && isButtonDrawnByScene == false && (
          <RestingSceneButton colorMode={colorMode} scene={scene} />
        )}
        <Text id={stateLabelId} style={looks.stateLabel}>
          {stateLabels[colorMode]}
        </Text>
      </Pressable>

      {layer}
    </>
  )
}

// A browser reads the hidden words the button points to. A phone reads a value.
function describeStateOnPhone(stateLabel: string) {
  if (Platform.OS == 'web') {
    return {}
  }

  return { accessibilityValue: { text: stateLabel } }
}

function pickScene(spread: ThemeSpread | ThemeScene | undefined) {
  if (spread == null || typeof spread == 'string') {
    return null
  }

  return spread
}

// The first picture of the scene, so the button looks the same before and in it.
function RestingSceneButton({ colorMode, scene }: RestingSceneButtonProps) {
  const design = useDesign()
  const middle = SCENE_BUTTON_SIZE / 2

  const { art } = drawScene(scene, {
    width: SCENE_BUTTON_SIZE,
    height: SCENE_BUTTON_SIZE,
    button: { x: middle, y: middle },
    isGettingDark: colorMode == 'light',
    action: { kind: 'resting' },
    promise: RESTING_PROMISE,
  })

  const shapes = art
    .filter(function isDrawnNow({ theme }) {
      return theme == colorMode
    })
    .flatMap(function readShapes(ownArt) {
      return ownArt.shapes
    })

  return (
    <SceneButton
      colors={pickSceneColors(design)}
      height={SCENE_BUTTON_SIZE}
      shapes={shapes}
      width={SCENE_BUTTON_SIZE}
    />
  )
}

function SunAndMoon({ colorMode }: SunAndMoonProps) {
  const design = useDesign()
  const isMotionReduced = useReducedMotion()
  const timeScale = useTimeScale()
  const isSettled = useRef(false)
  const [turned, setTurned] = useState(Number(colorMode == 'dark'))
  const [turn] = useState(function createTurn() {
    return new Animated.Value(turned)
  })

  useEffect(
    function followTurn() {
      const follow = turn.addListener(function drawTurn({ value }) {
        setTurned(value)
      })

      return function stopFollowing() {
        turn.removeListener(follow)
      }
    },
    [turn],
  )

  useEffect(
    function turnToNewTheme() {
      const isDark = Number(colorMode == 'dark')

      if (isMotionReduced || isSettled.current == false) {
        turn.setValue(isDark)

        return
      }

      const turning = Animated.timing(turn, {
        toValue: isDark,
        duration: TURN_MILLISECONDS * timeScale,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      })

      turning.start()
    },
    [colorMode, isMotionReduced, timeScale, turn],
  )

  // A page that was built ahead of time learns the saved theme right after it
  // opens. That is not a change, so the sign does not move for it.
  useEffect(function settleAfterFirstScreen() {
    const settling = setTimeout(function settle() {
      isSettled.current = true
    }, SETTLE_MILLISECONDS)

    return function stopSettling() {
      clearTimeout(settling)
    }
  }, [])

  const drawing = drawSunAndMoon(turned)

  return (
    <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
      <Path
        d={drawing.disc}
        stroke={design.foreground}
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
      <Path
        d={drawing.rays}
        stroke={design.foreground}
        strokeLinecap="round"
        strokeWidth={drawing.rayWidth}
      />
    </Svg>
  )
}

const TURN_MILLISECONDS = 520
const SETTLE_MILLISECONDS = 100
const SCENE_BUTTON_SIZE = 44
const NO_COLOR = 'transparent'

function describeLooks(design: Design) {
  const looks = StyleSheet.create({
    hit: {
      width: design.controlHeightSmall,
      height: design.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: design.radiusMedium,
      borderWidth: 1,
      borderColor: design.border,
      backgroundColor: design.background,
    },
    // A scene brings its own round button.
    sceneHit: {
      width: SCENE_BUTTON_SIZE,
      height: SCENE_BUTTON_SIZE,
      borderWidth: 0,
      borderRadius: SCENE_BUTTON_SIZE / 2,
      backgroundColor: NO_COLOR,
    },
    stateLabel: {
      display: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
