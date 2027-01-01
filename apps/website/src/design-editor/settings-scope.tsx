import { type ReactNode, useMemo, useSyncExternalStore } from 'react'
import { Platform, StyleSheet, Vibration } from 'react-native'
import { DesignProvider } from 'touchmade/design-provider'
import { DirectionProvider } from 'touchmade/direction'
import { createLanguage } from 'touchmade/language'
import type { Feeling } from 'touchmade/vibration'

import {
  readBuiltPageTheme,
  readThemeMode,
  subscribeToTheme,
} from '@/docs/theme/theme-document'

import { readDirection, readLanguageChoices } from './languages'
import { createDesignFromSettings, type DesignSettings } from './settings'

interface SettingsScopeProps {
  settings: DesignSettings
  children: ReactNode
  // As high as its room, for an app on a phone. Else as high as its content.
  fillsRoom?: boolean
  onFeel?: (feeling: Feeling) => void
}

const SHORT_BUZZ_MILLISECONDS = 12

// Everything inside looks, moves, speaks and feels as the settings say.
export function SettingsScope({
  settings,
  children,
  fillsRoom = false,
  onFeel,
}: SettingsScopeProps) {
  const shownMode = useShownMode(settings.colorMode)

  const chosenDesign = useMemo(
    function createChosenDesign() {
      return createDesignFromSettings(settings)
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

  // The outermost design colors the whole web page. This one repeats the docs'
  // own colors, so the chosen design stays inside.
  return (
    <DesignProvider colorMode="system">
      <DesignProvider
        colorMode={shownMode}
        language={chosenLanguage}
        design={chosenDesign}
        vibrate={vibrate}
      >
        <DirectionProvider
          direction={readDirection(settings.language)}
          entrance="none"
          style={fillsRoom && styles.filling}
        >
          {children}
        </DirectionProvider>
      </DesignProvider>
    </DesignProvider>
  )
}

// The docs have their own light and dark button, which wins over the device.
function useShownMode(chosenMode: DesignSettings['colorMode']) {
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

const styles = StyleSheet.create({
  filling: {
    flex: 1,
  },
})
