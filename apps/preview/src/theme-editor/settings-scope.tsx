import { DirectionProvider } from 'base-native/direction'
import { createLanguage } from 'base-native/language'
import { ThemeProvider } from 'base-native/theme-provider'
import type { Feeling } from 'base-native/vibration'
import { type ReactNode, useMemo, useSyncExternalStore } from 'react'
import { Platform, Vibration } from 'react-native'

import {
  readBuiltPageTheme,
  readThemeMode,
  subscribeToTheme,
} from '@/docs/theme-document'

import { readDirection, readLanguageChoices } from './languages'
import { createThemeFromSettings, type ThemeSettings } from './settings'

interface SettingsScopeProps {
  settings: ThemeSettings
  children: ReactNode
  onFeel?: (feeling: Feeling) => void
}

const SHORT_BUZZ_MILLISECONDS = 12

// Everything inside looks, moves, speaks and feels as the settings say.
export function SettingsScope({
  settings,
  children,
  onFeel,
}: SettingsScopeProps) {
  const shownMode = useShownMode(settings.colorMode)

  const chosenTheme = useMemo(
    function createChosenTheme() {
      return createThemeFromSettings(settings)
    },
    [settings],
  )

  const chosenLanguage = useMemo(
    function createChosenLanguage() {
      return createLanguage(readLanguageChoices(settings.language) ?? {})
    },
    [settings.language],
  )

  function vibrate(feeling: Feeling) {
    if (settings.vibration == 'off') {
      return
    }

    if (Platform.OS == 'web') {
      Vibration.vibrate(SHORT_BUZZ_MILLISECONDS)
    }

    onFeel?.(feeling)
  }

  // The outermost theme colors the whole web page. This one repeats the docs'
  // own colors, so the chosen theme stays inside.
  return (
    <ThemeProvider colorMode="system">
      <ThemeProvider
        colorMode={shownMode}
        language={chosenLanguage}
        theme={chosenTheme}
        vibrate={vibrate}
      >
        <DirectionProvider
          direction={readDirection(settings.language)}
          entrance="none"
        >
          {children}
        </DirectionProvider>
      </ThemeProvider>
    </ThemeProvider>
  )
}

// The docs have their own light and dark button, which wins over the device.
function useShownMode(chosenMode: ThemeSettings['colorMode']) {
  const docsMode = useSyncExternalStore(
    subscribeToTheme,
    readThemeMode,
    readBuiltPageTheme,
  )

  if (chosenMode == 'system' && Platform.OS == 'web') {
    return docsMode
  }

  return chosenMode
}
