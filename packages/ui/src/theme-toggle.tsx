import {
  Pressable,
  type StyleProp,
  StyleSheet,
  type ViewStyle,
} from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import type { Theme } from './theme'
import { prepareLooks, useLooks, useTheme } from './theme-provider'

export type ThemeMode = 'light' | 'dark'

interface ThemeToggleProps {
  label: string
  onThemeModeChange: (themeMode: ThemeMode) => void
  themeMode: ThemeMode
  style?: StyleProp<ViewStyle>
}

interface ThemeIconProps {
  themeMode: ThemeMode
}

function SunIcon() {
  const theme = useTheme()

  return (
    <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
      <Circle
        cx="8"
        cy="8"
        r="2.6"
        stroke={theme.foreground}
        strokeWidth={1.5}
      />
      <Path
        d="M8 1.4v1.7M8 12.9v1.7M1.4 8h1.7M12.9 8h1.7M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M3.3 12.7l1.2-1.2M11.5 4.5l1.2-1.2"
        stroke={theme.foreground}
        strokeLinecap="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

function MoonIcon() {
  const theme = useTheme()

  return (
    <Svg fill="none" height={16} viewBox="0 0 16 16" width={16}>
      <Path
        d="M9.1 2.1a4.8 4.8 0 1 0 4.4 7.2A3.9 3.9 0 0 1 9.1 2.1Z"
        stroke={theme.foreground}
        strokeLinejoin="round"
        strokeWidth={1.5}
      />
    </Svg>
  )
}

function ThemeIcon({ themeMode }: ThemeIconProps) {
  const isDark = themeMode == 'dark'

  if (isDark) {
    return <MoonIcon />
  }

  return <SunIcon />
}

export function ThemeToggle({
  label,
  onThemeModeChange,
  themeMode,
  style,
}: ThemeToggleProps) {
  const looks = useLooks(describeLooks)

  function handlePress() {
    const isLight = themeMode == 'light'

    if (isLight) {
      onThemeModeChange('dark')

      return
    }

    onThemeModeChange('light')
  }

  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      onPress={handlePress}
      style={[looks.hit, style]}
    >
      <ThemeIcon themeMode={themeMode} />
    </Pressable>
  )
}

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
  })

  return looks
}

prepareLooks(describeLooks)
