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
import { drawSunAndMoon } from './sun-and-moon'
import { Text } from './text'
import type { Theme } from './theme'
import {
  prepareLooks,
  useLooks,
  useTheme,
  useVibration,
} from './theme-provider'
import type { ThemeSpread } from './theme-spreads'
import { useReducedMotion, useTimeScale } from './use-reduced-motion'
import { type ThemeMode, useThemeSpread } from './use-theme-spread'

export { THEME_SPREADS, type ThemeSpread } from './theme-spreads'
export type { ThemeMode } from './use-theme-spread'

interface ThemeToggleProps {
  label: string
  colorMode: ThemeMode
  onColorModeChange: (themeMode: ThemeMode) => void
  spread?: ThemeSpread
  duration?: number
  lightLabel?: string
  darkLabel?: string
  style?: StyleProp<ViewStyle>
}

interface SunAndMoonProps {
  colorMode: ThemeMode
}

export function ThemeToggle({
  label,
  colorMode,
  onColorModeChange,
  spread,
  duration,
  lightLabel = 'Light theme is on',
  darkLabel = 'Dark theme is on',
  style,
}: ThemeToggleProps) {
  const looks = useLooks(describeLooks)
  const vibrate = useVibration()
  const stateLabelId = useId()
  const stateLabels = { light: lightLabel, dark: darkLabel }

  const { buttonRef, changeTheme, layer } = useThemeSpread({
    colorMode,
    onColorModeChange,
    spread,
    duration,
  })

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
        style={[looks.hit, style]}
        {...describeStateOnPhone(stateLabels[colorMode])}
      >
        <SunAndMoon colorMode={colorMode} />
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

function SunAndMoon({ colorMode }: SunAndMoonProps) {
  const theme = useTheme()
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
        stroke={theme.foreground}
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
      <Path
        d={drawing.rays}
        stroke={theme.foreground}
        strokeLinecap="round"
        strokeWidth={drawing.rayWidth}
      />
    </Svg>
  )
}

const TURN_MILLISECONDS = 520
const SETTLE_MILLISECONDS = 100

function describeLooks(theme: Theme) {
  const looks = StyleSheet.create({
    hit: {
      width: theme.controlHeightSmall,
      height: theme.controlHeightSmall,
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: theme.radiusMedium,
      borderWidth: 1,
      borderColor: theme.border,
      backgroundColor: theme.background,
    },
    stateLabel: {
      display: 'none',
    },
  })

  return looks
}

prepareLooks(describeLooks)
